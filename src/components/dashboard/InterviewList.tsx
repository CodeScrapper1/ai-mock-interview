"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatScore } from "@/lib/utils";
import { ArrowRight, Clock, CheckCircle, PlayCircle } from "lucide-react";
import type { Interview } from "@/types";

interface InterviewListProps {
  interviews: (Interview & { _count: { questions: number } })[];
  showViewAll?: boolean;
}

const statusConfig = {
  PENDING: { label: "Pending", variant: "warning" as const, icon: Clock },
  IN_PROGRESS: {
    label: "In Progress",
    variant: "info" as const,
    icon: PlayCircle,
  },
  COMPLETED: {
    label: "Completed",
    variant: "success" as const,
    icon: CheckCircle,
  },
};

export default function InterviewList({
  interviews,
  showViewAll = false,
}: InterviewListProps) {
  if (interviews.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800">
            <PlayCircle className="h-8 w-8 text-zinc-400" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            No interviews yet
          </h3>
          <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
            Start your first mock interview to get AI-powered feedback.
          </p>
          <Button variant="primary" asChild>
            <Link href="/interview/new">
              Start your first interview
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const displayInterviews = showViewAll ? interviews : interviews.slice(0, 5);

  return (
    <div className="space-y-3">
      {displayInterviews.map((interview) => {
        const status = statusConfig[interview.status];
        const StatusIcon = status.icon;

        return (
          <Link key={interview.id} href={`/interview/${interview.id}`}>
            <Card className="transition-all duration-200 hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700">
              <CardContent className="flex items-center justify-between p-5">
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      interview.status === "COMPLETED"
                        ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
                        : interview.status === "IN_PROGRESS"
                          ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                          : "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400"
                    }`}
                  >
                    <StatusIcon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      {interview.role}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {interview.seniority}
                      </span>
                      <span className="text-xs text-zinc-300 dark:text-zinc-600">
                        ·
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDate(interview.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={status.variant}>
                    <StatusIcon className="mr-1 h-3 w-3" />
                    {status.label}
                  </Badge>
                  {interview.score !== null && (
                    <span className="text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                      {formatScore(interview.score)}
                    </span>
                  )}
                  <ArrowRight className="h-4 w-4 text-zinc-400" />
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}

      {showViewAll && interviews.length > 5 && (
        <div className="pt-2 text-center">
          <Button variant="outline" asChild>
            <Link href="/history">
              View all interviews
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
