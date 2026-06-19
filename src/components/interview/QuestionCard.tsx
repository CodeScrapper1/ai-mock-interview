"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Code2, MessageSquare, CheckCircle, XCircle } from "lucide-react";

interface QuestionCardProps {
  question: string;
  type: string;
  index: number;
  total: number;
  isActive?: boolean;
  isAnswered?: boolean;
  score?: number | null;
  isCurrentQuestion?: boolean;
}

export default function QuestionCard({
  question,
  type,
  index,
  total,
  isActive = true,
  isAnswered = false,
  score,
  isCurrentQuestion = false,
}: QuestionCardProps) {
  const isTechnical = type === "TECHNICAL";

  return (
    <Card
      className={cn(
        "transition-all duration-300",
        isCurrentQuestion && "ring-2 ring-indigo-500 shadow-lg",
        isAnswered && !isCurrentQuestion && "opacity-60",
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold",
              isCurrentQuestion
                ? "bg-indigo-600 text-white"
                : isAnswered
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
            )}
          >
            {index + 1}
          </div>
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            Question {index + 1} of {total}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={isTechnical ? "info" : "secondary"}
            className="flex items-center gap-1"
          >
            {isTechnical ? (
              <Code2 className="h-3 w-3" />
            ) : (
              <MessageSquare className="h-3 w-3" />
            )}
            {isTechnical ? "Technical" : "Behavioral"}
          </Badge>
          {isAnswered && score !== null && score !== undefined && (
            <Badge variant={score >= 70 ? "success" : score >= 50 ? "warning" : "destructive"}>
              {score}/100
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
          {question}
        </p>
      </CardContent>
    </Card>
  );
}
