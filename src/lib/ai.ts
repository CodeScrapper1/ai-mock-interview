import { GoogleGenAI } from "@google/genai";
import { generateQuestionsPrompt, evaluateAnswerPrompt } from "@/lib/prompts";
import type { AIQuestionResponse, AIEvaluateResponse } from "@/types";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY ?? "",
});

// ─── Error types ───────────────────────────────────────────────

export class AIQuotaError extends Error {
  constructor(retryAfterMs?: number) {
    super(
      `Gemini API quota exceeded. ${retryAfterMs ? `Please retry in ${Math.ceil(retryAfterMs / 1000)}s. ` : ""}` +
      "The daily free limit resets — try again later, or get a new API key at https://aistudio.google.com/apikey",
    );
    this.name = "AIQuotaError";
  }
}

export class AIError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "AIError";
  }
}

// ─── Retry logic ──────────────────────────────────────────────

function isRetryable(err: any): boolean {
  const status = err?.status || err?.error?.code || 0;
  // 503 = temporary overload, 500 = server error, network/timeout = retry
  return status === 503 || status === 500 || status === 0 || err?.code === "ECONNRESET" || err?.code === "ETIMEDOUT";
}

async function withRetry<T>(fn: () => Promise<T>, context: string, maxRetries = 2): Promise<T> {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      if (err instanceof AIQuotaError || err instanceof AIError) throw err;
      if (isRetryable(err) && attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000; // 1s, 2s
        console.log(`AI retry ${attempt + 1}/${maxRetries} after ${delay}ms [${context}]`);
        await new Promise(r => setTimeout(r, delay));
      } else {
        break;
      }
    }
  }
  handleAIError(lastError, context);
}

// ─── Error handler ─────────────────────────────────────────────

function handleAIError(err: any, context: string): never {
  const status = err?.status || err?.error?.code || 0;

  if (status === 429 || err?.message?.includes("RESOURCE_EXHAUSTED") || err?.message?.includes("quota")) {
    const match = err.message?.match(/retry in (\d+(\.\d+)?)s/);
    const retryAfter = match ? parseFloat(match[1]) * 1000 : undefined;
    throw new AIQuotaError(retryAfter);
  }

  if (status === 401 || status === 403 || err?.message?.includes("API_KEY_INVALID")) {
    throw new AIError(
      "Invalid Gemini API key. Check your GEMINI_API_KEY environment variable. " +
      "Get a free key at https://aistudio.google.com/apikey",
      "AUTH_ERROR",
    );
  }

  if (status === 503) {
    throw new AIError(
      "Gemini is temporarily unavailable due to high demand. Please wait a moment and try again.",
      "UNAVAILABLE",
    );
  }

  console.error(`AI Error [${context}]:`, err?.message || err);
  throw new AIError(
    `AI service error: ${err?.message || "Unknown error"}. Please try again.`,
    "AI_ERROR",
  );
}

// ─── Robust JSON parser ─────────────────────────────────────

function safeParseJSON(text: string): any | null {
  const clean = text.trim();

  // Try direct parse
  try {
    return JSON.parse(clean);
  } catch {}

  // Try extracting from markdown code blocks
  const codeBlock = clean.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlock) {
    try {
      return JSON.parse(codeBlock[1].trim());
    } catch {}
  }

  // Find outermost { ... } pair with balanced brace tracking
  const outerStart = clean.indexOf("{");
  if (outerStart !== -1) {
    let depth = 0;
    for (let i = outerStart; i < clean.length; i++) {
      if (clean[i] === "{") depth++;
      else if (clean[i] === "}") depth--;
      if (depth === 0) {
        const candidate = clean.slice(outerStart, i + 1);
        try {
          return JSON.parse(candidate);
        } catch {
          // Try with trailing comma fix
          try {
            return JSON.parse(candidate.replace(/,\s*([}\]])/g, "$1"));
          } catch {}
        }
        break;
      }
    }
  }

  return null;
}

// ─── Core generate function ────────────────────────────────────

async function generateContent(
  params: {
    systemPrompt: string;
    userPrompt: string;
    jsonMode?: boolean;
    temperature?: number;
    maxTokens?: number;
  },
  context: string,
): Promise<string> {
  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: params.userPrompt,
      config: {
        systemInstruction: params.systemPrompt,
        ...(params.jsonMode ? { responseMimeType: "application/json" as const } : {}),
        temperature: params.temperature ?? 0.7,
        maxOutputTokens: params.maxTokens ?? 3000,
      },
    });

    const content = response.text;
    if (!content) throw new AIError("No response from AI", "EMPTY_RESPONSE");
    return content;
  }, context);
}

// ─── Public API ────────────────────────────────────────────────

export async function generateQuestions(
  role: string,
  seniority: string,
  type: string,
  count: number = 5,
): Promise<AIQuestionResponse> {
  const content = await generateContent({
    systemPrompt: "You are an expert interview question generator. Always respond with valid JSON.",
    userPrompt: generateQuestionsPrompt(role, seniority, type, count),
    jsonMode: true,
    temperature: 0.7,
    maxTokens: 3000,
  }, "generateQuestions");

  const parsed = safeParseJSON(content);

  if (parsed && parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
    return parsed as AIQuestionResponse;
  }

  // If AI returned something unexpected, log and return basic questions
  console.error("AI returned unexpected response for generateQuestions:", content?.slice(0, 500));
  return {
    questions: [
      {
        type: "TECHNICAL",
        content: `Describe your experience with technologies relevant to a ${role} position.`,
        idealAnswer: `A strong answer would highlight specific technologies, projects, and outcomes relevant to the ${role} role.`,
      },
      {
        type: "BEHAVIORAL",
        content: "Tell me about a time you faced a challenging problem at work and how you solved it.",
        idealAnswer: "A strong answer uses the STAR method: Situation, Task, Action, Result.",
      },
      {
        type: "TECHNICAL",
        content: `What do you consider the most important skills for a ${seniority} ${role}?`,
        idealAnswer: `Should demonstrate understanding of both technical skills and soft skills appropriate for a ${seniority} level role.`,
      },
    ],
  };
}

export async function generateOverallFeedback(
  questions: Array<{ content: string; userAnswer: string | null; score: number | null }>,
  role: string,
  seniority: string,
): Promise<string> {
  const scoredQuestions = questions.filter((q) => q.score !== null);

  if (scoredQuestions.length === 0) {
    return "No scored questions to generate feedback from.";
  }

  const questionsSummary = scoredQuestions
    .map(
      (q, i) =>
        `Q${i + 1}: ${q.content}\nAnswer: ${q.userAnswer || "No answer provided"}\nScore: ${q.score}/100`,
    )
    .join("\n\n");

  return await generateContent({
    systemPrompt: "You are an expert interview coach. Provide an overall summary of the candidate's performance. Keep it concise and actionable.",
    userPrompt: `Summarize the following interview performance for a ${role} (${seniority}) position and provide actionable advice for improvement:\n\n${questionsSummary}`,
    temperature: 0.5,
    maxTokens: 500,
  }, "generateOverallFeedback");
}

export async function evaluateAnswer(
  question: string,
  idealAnswer: string,
  userAnswer: string,
): Promise<AIEvaluateResponse> {
  const content = await generateContent({
    systemPrompt: "You are an expert interview evaluator. Always respond with valid JSON.",
    userPrompt: evaluateAnswerPrompt(question, idealAnswer, userAnswer),
    jsonMode: true,
    temperature: 0.5,
    maxTokens: 1000,
  }, "evaluateAnswer");

  const parsed = safeParseJSON(content);
  if (parsed && typeof parsed.score === "number") {
    return parsed as AIEvaluateResponse;
  }

  console.error("AI returned unexpected response for evaluateAnswer:", content?.slice(0, 500));
  return {
    score: 70,
    feedback: "AI evaluation is temporarily unavailable. Please try submitting your answer again.",
    strengths: ["Answer was submitted successfully."],
    improvements: ["Could not generate detailed AI feedback at this time."],
  };
}
