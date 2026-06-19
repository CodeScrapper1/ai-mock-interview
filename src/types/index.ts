import type { Interview, Question } from "@prisma/client";
export type { Interview, Question };

export type InterviewType = "TECHNICAL" | "BEHAVIORAL" | "MIXED";
export type InterviewStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";
export type QuestionType = "TECHNICAL" | "BEHAVIORAL";

export interface CreateInterviewInput {
  type: InterviewType;
  role: string;
  seniority: string;
}

export interface GenerateQuestionsInput {
  type: InterviewType;
  role: string;
  seniority: string;
  count: number;
}

export interface InterviewStats {
  totalInterviews: number;
  averageScore: number;
  completedInterviews: number;
  interviewsByType: {
    TECHNICAL: number;
    BEHAVIORAL: number;
    MIXED: number;
  };
}

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIQuestionResponse {
  questions: Array<{
    type: QuestionType;
    content: string;
    idealAnswer: string;
  }>;
}

export interface AIEvaluateResponse {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}
