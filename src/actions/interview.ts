"use server";

import { auth, signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateQuestions, evaluateAnswer, generateOverallFeedback } from "@/lib/ai";
import { revalidatePath } from "next/cache";
import type { CreateInterviewInput } from "@/types";

// ─── Auth Actions ───────────────────────────────────────────────

export async function logoutUser() {
  await signOut({ redirect: true, redirectTo: "/" });
}

// ─── Interview Actions ──────────────────────────────────────────

export async function createInterview(input: CreateInterviewInput) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const interview = await prisma.interview.create({
    data: {
      userId: session.user.id,
      type: input.type,
      role: input.role,
      seniority: input.seniority,
      status: "PENDING",
    },
  });

  revalidatePath("/dashboard");
  return interview;
}

export async function startInterview(interviewId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  // Get the interview
  const interview = await prisma.interview.findUnique({
    where: { id: interviewId },
    include: { questions: { orderBy: { orderIndex: "asc" } } },
  });

  if (!interview || interview.userId !== session.user.id) {
    throw new Error("Interview not found");
  }

  // If questions already exist, return the interview
  if (interview.questions.length > 0) {
    return interview;
  }

  // Generate questions using AI
  const aiResponse = await generateQuestions(
    interview.role,
    interview.seniority,
    interview.type,
    5,
  );

  // Save questions to database
  for (let i = 0; i < aiResponse.questions.length; i++) {
    const q = aiResponse.questions[i];
    await prisma.question.create({
      data: {
        interviewId: interview.id,
        type: q.type,
        content: q.content,
        idealAnswer: q.idealAnswer,
        orderIndex: i,
      },
    });
  }

  // Update interview status
  await prisma.interview.update({
    where: { id: interviewId },
    data: { status: "IN_PROGRESS" },
  });

  revalidatePath(`/interview/${interviewId}`);

  return prisma.interview.findUnique({
    where: { id: interviewId },
    include: { questions: { orderBy: { orderIndex: "asc" } } },
  });
}

export async function submitAnswer(
  questionId: string,
  interviewId: string,
  userAnswer: string,
) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const question = await prisma.question.findUnique({
    where: { id: questionId },
    include: { interview: true },
  });

  if (!question || question.interview.userId !== session.user.id) {
    throw new Error("Question not found");
  }

  // Save the user answer
  await prisma.question.update({
    where: { id: questionId },
    data: { userAnswer },
  });

  // Evaluate the answer using AI
  if (question.idealAnswer) {
    try {
      const evaluation = await evaluateAnswer(
        question.content,
        question.idealAnswer,
        userAnswer,
      );

      await prisma.question.update({
        where: { id: questionId },
        data: {
          score: evaluation.score,
          feedback: JSON.stringify({
            feedback: evaluation.feedback,
            strengths: evaluation.strengths,
            improvements: evaluation.improvements,
          }),
        },
      });

      return evaluation;
    } catch (err) {
      console.error("Failed to evaluate answer:", err);
      // Save a placeholder so the interview can continue
      await prisma.question.update({
        where: { id: questionId },
        data: {
          feedback: JSON.stringify({
            feedback: "AI evaluation is temporarily unavailable. Please try again later.",
            strengths: [],
            improvements: [],
          }),
        },
      });
      return null;
    }
  }

  revalidatePath(`/interview/${interviewId}`);
  return null;
}

export async function completeInterview(interviewId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const interview = await prisma.interview.findUnique({
    where: { id: interviewId },
    include: { questions: true },
  });

  if (!interview || interview.userId !== session.user.id) {
    throw new Error("Interview not found");
  }

  // Calculate average score
  const scoredQuestions = (interview.questions as Array<{ score: number | null }>).filter(
    (q) => q.score !== null,
  );
  const averageScore =
    scoredQuestions.length > 0
      ? Math.round(
          (scoredQuestions as Array<{ score: number }>).reduce((sum: number, q) => sum + q.score, 0) /
            scoredQuestions.length,
        )
      : null;

  // Generate overall feedback using AI
  let overallFeedback = null;
  if (scoredQuestions.length > 0) {
    try {
      overallFeedback = await generateOverallFeedback(
        scoredQuestions as Array<{ content: string; userAnswer: string | null; score: number | null }>,
        interview.role,
        interview.seniority,
      );
    } catch (e) {
      console.error("Failed to generate overall feedback:", e);
    }
  }

  // Update interview
  await prisma.interview.update({
    where: { id: interviewId },
    data: {
      status: "COMPLETED",
      score: averageScore,
      feedback: overallFeedback,
      completedAt: new Date(),
    },
  });

  // Send to n8n if webhook URL is configured
  if (process.env.N8N_WEBHOOK_URL) {
    try {
      await fetch(`${process.env.N8N_WEBHOOK_URL}interview-completed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: interview.id,
          userId: session.user.id,
          role: interview.role,
          seniority: interview.seniority,
          type: interview.type,
          score: averageScore,
          totalQuestions: interview.questions.length,
          answeredQuestions: scoredQuestions.length,
        }),
      });
    } catch (e) {
      console.error("Failed to notify n8n:", e);
    }
  }

  revalidatePath(`/interview/${interviewId}`);
  revalidatePath("/dashboard");
  revalidatePath("/history");

  return {
    score: averageScore,
    feedback: overallFeedback,
  };
}

export async function getUserInterviews() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.interview.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInterviewDetails(interviewId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  return prisma.interview.findFirst({
    where: {
      id: interviewId,
      userId: session.user.id,
    },
    include: {
      questions: { orderBy: { orderIndex: "asc" } },
    },
  });
}

export async function getInterviewStats() {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      totalInterviews: 0,
      averageScore: 0,
      completedInterviews: 0,
      interviewsByType: { TECHNICAL: 0, BEHAVIORAL: 0, MIXED: 0 },
    };
  }

  const interviews = await prisma.interview.findMany({
    where: { userId: session.user.id },
  });

  const completed = interviews.filter((i) => i.status === "COMPLETED");
  const scores = completed.filter((i) => i.score !== null);
  const averageScore =
    scores.length > 0
      ? Math.round(
          scores.reduce((sum, i) => sum + (i.score ?? 0), 0) / scores.length,
        )
      : 0;

  return {
    totalInterviews: interviews.length,
    averageScore,
    completedInterviews: completed.length,
    interviewsByType: {
      TECHNICAL: interviews.filter((i) => i.type === "TECHNICAL").length,
      BEHAVIORAL: interviews.filter((i) => i.type === "BEHAVIORAL").length,
      MIXED: interviews.filter((i) => i.type === "MIXED").length,
    },
  };
}
