"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ThumbsUp, Lightbulb, MessageSquare, Star } from "lucide-react";

interface FeedbackData {
  feedback: string;
  strengths: string[];
  improvements: string[];
}

interface FeedbackPanelProps {
  score: number;
  feedbackJson: string;
  className?: string;
}

export default function FeedbackPanel({
  score,
  feedbackJson,
  className,
}: FeedbackPanelProps) {
  let feedbackData: FeedbackData | null = null;
  try {
    feedbackData = JSON.parse(feedbackJson) as FeedbackData;
  } catch {
    // If it's not JSON, treat the whole string as feedback
  }

  const scoreColor =
    score >= 80
      ? "text-green-600"
      : score >= 60
        ? "text-yellow-600"
        : "text-red-600";

  const scoreBg =
    score >= 80
      ? "bg-green-100 dark:bg-green-900/30"
      : score >= 60
        ? "bg-yellow-100 dark:bg-yellow-900/30"
        : "bg-red-100 dark:bg-red-900/30";

  return (
    <Card className={cn("border-green-200 dark:border-green-800", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
          AI Feedback
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score */}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold",
              scoreBg,
              scoreColor,
            )}
          >
            {score}
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Score: {score}/100
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {score >= 80
                ? "Excellent answer!"
                : score >= 60
                  ? "Good answer with room for improvement"
                  : "Needs improvement"}
            </p>
          </div>
        </div>

        {/* Feedback text */}
        {feedbackData?.feedback && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              <MessageSquare className="h-4 w-4" />
              Detailed Feedback
            </div>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {feedbackData.feedback}
            </p>
          </div>
        )}

        {/* Strengths */}
        {feedbackData?.strengths && feedbackData.strengths.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-400">
              <ThumbsUp className="h-4 w-4" />
              Strengths
            </div>
            <ul className="space-y-1">
              {feedbackData.strengths.map((s, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Improvements */}
        {feedbackData?.improvements && feedbackData.improvements.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
              <Lightbulb className="h-4 w-4" />
              Areas for Improvement
            </div>
            <ul className="space-y-1">
              {feedbackData.improvements.map((imp, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  {imp}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!feedbackData && feedbackJson && (
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {feedbackJson}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
