"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import QuestionCard from "@/components/interview/QuestionCard";
import AnswerInput from "@/components/interview/AnswerInput";
import FeedbackPanel from "@/components/interview/FeedbackPanel";
import InterviewTimer from "@/components/interview/InterviewTimer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trophy,
  BarChart3,
  Home,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import type { Interview, Question } from "@/types";

interface InterviewData extends Interview {
  questions: Question[];
}

export default function InterviewSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [error, setError] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [overallScore, setOverallScore] = useState<number | null>(null);
  const [overallFeedback, setOverallFeedback] = useState<string | null>(null);
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);
  const [interviewId, setInterviewId] = useState<string>("");

  useEffect(() => {
    const init = async () => {
      const { id } = await params;
      setInterviewId(id);
      await loadInterview(id);
    };
    init();
  }, [params]);

  const loadInterview = async (id: string) => {
    try {
      const { getInterviewDetails } = await import("@/actions/interview");
      const data = await getInterviewDetails(id);
      if (data) {
        setInterview(data as unknown as InterviewData);
        if (data.status === "COMPLETED") {
          setIsCompleted(true);
          setOverallScore(data.score);
          setOverallFeedback(data.feedback);
        }
        if (data.status === "IN_PROGRESS") {
          setTimerRunning(true);
          // Find the first unanswered question
          const firstUnanswered = (data.questions as Question[]).findIndex(
            (q) => !q.userAnswer,
          );
          if (firstUnanswered >= 0) {
            setCurrentQuestionIndex(firstUnanswered);
          }
        }
      }
    } catch (err) {
      setError("Failed to load interview");
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      const { startInterview } = await import("@/actions/interview");
      const data = await startInterview(interviewId);
      if (data) {
        setInterview(data as unknown as InterviewData);
        setTimerRunning(true);
      }
    } catch (err: any) {
      const message = err?.message || "";
      if (message.includes("quota") || message.includes("429")) {
        setError(
          "Gemini API quota exceeded. The daily free limit resets — try again later. Get a new API key at https://aistudio.google.com/apikey if needed.",
        );
      } else if (message.includes("API key") || message.includes("AUTH_ERROR")) {
        setError(
          "Gemini API key is missing or invalid. Add GEMINI_API_KEY to your .env file. Get a free key at https://aistudio.google.com/apikey",
        );
      } else {
        setError(message || "Failed to start interview. Please try again.");
      }
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async (questionId: string, answer: string) => {
    try {
      const { submitAnswer } = await import("@/actions/interview");
      await submitAnswer(questionId, interviewId, answer);

      // Reload to get updated data with feedback
      await loadInterview(interviewId);

      // Move to next question
      if (interview && currentQuestionIndex < interview.questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Failed to submit answer:", err);
    }
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      const { completeInterview } = await import("@/actions/interview");
      const result = await completeInterview(interviewId);
      setOverallScore(result.score);
      setOverallFeedback(result.feedback);
      setIsCompleted(true);
      setTimerRunning(false);
      setShowCompletionDialog(true);
    } catch (err) {
      setError("Failed to complete interview");
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
          <p className="mt-4 text-sm text-zinc-500">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="flex flex-col items-center py-12">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 dark:bg-red-900/30">
              <AlertCircle className="h-7 w-7 text-red-600" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">
              Interview Not Found
            </h2>
            <p className="mb-6 text-sm text-zinc-500">
              {error || "The interview you're looking for doesn't exist."}
            </p>
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = interview.questions[currentQuestionIndex];
  const isCurrentQuestionAnswered = currentQuestion?.userAnswer != null;
  const allQuestionsAnswered = interview.questions.every((q) => q.userAnswer);
  const answeredCount = interview.questions.filter((q) => q.userAnswer).length;

  // Completion screen
  if (isCompleted) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Completion Dialog */}
        <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                <Trophy className="h-8 w-8 text-green-600" />
              </div>
              <DialogTitle className="text-2xl">Interview Complete!</DialogTitle>
              <DialogDescription>
                Great job! Here&apos;s your performance summary.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center gap-2 py-4">
              <p className="text-5xl font-bold text-zinc-900 dark:text-zinc-50">
                {overallScore ?? "N/A"}
              </p>
              <p className="text-sm text-zinc-500">Overall Score</p>
            </div>
            <DialogFooter className="flex flex-col gap-2 sm:flex-row">
              <Button variant="outline" className="flex-1" asChild>
                <Link href="/dashboard">
                  <Home className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
              <Button variant="primary" className="flex-1" asChild>
                <Link href="/interview/new">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  New Interview
                </Link>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Summary Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Interview Review
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {interview.role} &middot; {interview.seniority}
          </p>
        </div>

        {/* Overall Score Card */}
        <Card className="border-green-200 dark:border-green-800">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <Trophy className="h-10 w-10 text-green-600" />
            </div>
            <p className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
              {overallScore ?? "N/A"}
            </p>
            <p className="mt-1 text-sm text-zinc-500">Overall Score</p>
            <div className="mt-4 flex items-center gap-6 text-sm text-zinc-500">
              <span>{answeredCount} Questions Answered</span>
              <span>{interview.questions.length} Total Questions</span>
            </div>
          </CardContent>
        </Card>

        {/* Overall Feedback */}
        {overallFeedback && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5 text-indigo-600" />
                Overall Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {overallFeedback}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Questions Review */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Question Review
          </h2>
          <ScrollArea className="max-h-[600px] pr-4">
            <div className="space-y-4">
              {interview.questions.map((q, i) => (
                <Card key={q.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <Badge variant={q.type === "TECHNICAL" ? "info" : "secondary"}>
                        {q.type}
                      </Badge>
                      {q.score !== null && (
                        <Badge
                          variant={
                            q.score >= 70
                              ? "success"
                              : q.score >= 50
                                ? "warning"
                                : "destructive"
                          }
                        >
                          {q.score}/100
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-zinc-500">Question {i + 1}</p>
                      <p className="mt-1 text-zinc-900 dark:text-zinc-50">
                        {q.content}
                      </p>
                    </div>
                    {q.userAnswer && (
                      <div>
                        <p className="text-sm font-medium text-zinc-500">
                          Your Answer
                        </p>
                        <p className="mt-1 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                          {q.userAnswer}
                        </p>
                      </div>
                    )}
                    {q.feedback && (
                      <FeedbackPanel
                        score={q.score ?? 0}
                        feedbackJson={q.feedback}
                      />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-3 pb-8">
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <Button variant="primary" asChild>
            <Link href="/interview/new">
              <RefreshCw className="mr-2 h-4 w-4" />
              New Interview
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              {interview.role}
            </h1>
            <p className="text-sm text-zinc-500">
              {interview.seniority} &middot;{" "}
              {interview.type === "TECHNICAL"
                ? "Technical"
                : interview.type === "BEHAVIORAL"
                  ? "Behavioral"
                  : "Mixed"}{" "}
              Interview
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <InterviewTimer isRunning={timerRunning} />
          {interview.status === "IN_PROGRESS" && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleComplete}
              disabled={completing}
            >
              {completing ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-1 h-4 w-4" />
              )}
              {completing ? "Completing..." : "End Interview"}
            </Button>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{
                width: `${(answeredCount / interview.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>
        <span className="text-sm font-medium text-zinc-500">
          {answeredCount}/{interview.questions.length}
        </span>
      </div>

      {/* Questions List */}
        <div className="space-y-4 pr-4">
          {interview.questions.map((q, i) => {
            const isAnswered = q.userAnswer != null;
            return (
              <QuestionCard
                key={q.id}
                question={q.content}
                type={q.type}
                index={i}
                total={interview.questions.length}
                isCurrentQuestion={i === currentQuestionIndex}
                isAnswered={isAnswered}
                score={q.score}
              />
            );
          })}
        </div>

      {/* Answer Input or Start Button */}
      {interview.status === "PENDING" ? (
        <Card className="border-dashed border-indigo-300">
          <CardContent className="flex flex-col items-center py-12">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-900/30">
              <Clock className="h-7 w-7 text-indigo-600" />
            </div>
            <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Ready to Begin?
            </h2>
            <p className="mb-6 max-w-md text-center text-sm text-zinc-500">
              Your interview questions will be generated using AI. Take your
              time and answer each question thoughtfully.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={handleStart}
              disabled={starting}
            >
              {starting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Questions...
                </>
              ) : (
                <>
                  Start Interview
                  <ArrowLeft className="ml-2 h-5 w-5 rotate-180" />
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ) : currentQuestion ? (
        <AnswerInput
          questionId={currentQuestion.id}
          question={currentQuestion.content}
          onSubmit={handleSubmitAnswer}
          disabled={isCurrentQuestionAnswered}
        />
      ) : null}

      {/* Navigation between questions */}
      {interview.status === "IN_PROGRESS" && (
        <div className="flex justify-center gap-2">
          {interview.questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestionIndex(i)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                i === currentQuestionIndex
                  ? "bg-indigo-600 text-white"
                  : q.userAnswer
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
