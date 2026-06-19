export function getInterviewerSystemPrompt(role: string, seniority: string, type: string): string {
  return `You are an expert technical interviewer conducting a ${type.toLowerCase()} interview for a ${seniority} ${role} position.

Your job is to:
1. Ask relevant, challenging questions appropriate for the role and seniority level
2. Evaluate the candidate's responses thoroughly
3. Provide constructive feedback
4. Assign fair scores

Be professional, objective, and helpful. Ask one question at a time and wait for the response before asking the next question or providing feedback.`;
}

export function generateQuestionsPrompt(role: string, seniority: string, type: string, count: number): string {
  const behavioralAspects = [
    "Tell me about a time you faced a difficult challenge and how you handled it",
    "Describe a situation where you had to work with a difficult team member",
    "How do you prioritize your work when dealing with multiple deadlines",
    "Tell me about a project you're proud of and your specific contributions",
    "Describe a time you received constructive criticism and how you responded",
  ];

  const technicalAspects = [
    "System design and architecture principles",
    "Data structures and algorithms",
    "Problem-solving approaches",
    "Best practices and design patterns",
    "Domain-specific technical knowledge",
  ];

  return `You are generating interview questions for a ${seniority} ${role} position. The interview type is ${type.toLowerCase()}.

Generate exactly ${count} interview questions. ${type === "TECHNICAL" ? "Focus on technical questions." : type === "BEHAVIORAL" ? "Focus on behavioral questions." : "Mix technical and behavioral questions."}

For each question provide:
- The question content
- The type (TECHNICAL or BEHAVIORAL)
- An ideal or model answer that demonstrates what a strong candidate would say

Make the questions appropriately challenging for a ${seniority} level role.

Return the response as a JSON object with a "questions" array containing objects with "type", "content", and "idealAnswer" fields.

${type === "BEHAVIORAL" || type === "MIXED" ? `Example behavioral areas: ${behavioralAspects.join(", ")}` : ""}
${type === "TECHNICAL" || type === "MIXED" ? `Example technical areas: ${technicalAspects.join(", ")}` : ""}`;
}

export function evaluateAnswerPrompt(question: string, idealAnswer: string, userAnswer: string): string {
  return `Evaluate the following interview answer.

Question: "${question}"

Ideal/Model Answer: "${idealAnswer}"

Candidate's Answer: "${userAnswer}"

Provide a detailed evaluation including:
1. A score out of 100
2. Detailed feedback on the answer
3. Key strengths demonstrated
4. Areas for improvement

Return the response as a JSON object with fields: "score" (number), "feedback" (string), "strengths" (array of strings), "improvements" (array of strings).`;
}

export function generateFollowUpQuestion(
  previousQuestion: string,
  previousAnswer: string,
  role: string,
  seniority: string,
): string {
  return `Based on the following interview exchange for a ${seniority} ${role} position, generate a relevant follow-up question that probes deeper into the topic.

Previous Question: "${previousQuestion}"
Candidate's Answer: "${previousAnswer}"

Generate a thoughtful follow-up question that challenges the candidate to elaborate further or address an aspect they missed.

Return just the question as a plain string, no JSON formatting.`;
}
