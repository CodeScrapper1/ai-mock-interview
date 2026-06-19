import { getUserInterviews } from "@/actions/interview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import InterviewList from "@/components/dashboard/InterviewList";
import { History, Filter, BarChart3, TrendingUp } from "lucide-react";
import type { InterviewStatus } from "@/types";

export default async function HistoryPage() {
  const interviews = await getUserInterviews();

  const technicalInterviews = interviews.filter(
    (i: { type: string }) => i.type === "TECHNICAL",
  );
  const behavioralInterviews = interviews.filter(
    (i: { type: string }) => i.type === "BEHAVIORAL",
  );
  const completedInterviews = interviews.filter(
    (i: { status: string }) => i.status === "COMPLETED",
  );
  const averageScore =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce(
            (sum: number, i: { score: number | null }) => sum + (i.score ?? 0),
            0,
          ) / completedInterviews.length,
        )
      : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Interview History
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Review your past interviews and track your progress.
        </p>
      </div>

      {/* Stats Summary */}
      {interviews.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  {interviews.length}
                </p>
                <p className="text-xs text-zinc-500">Total Interviews</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  {averageScore}%
                </p>
                <p className="text-xs text-zinc-500">Average Score</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Filter className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  {completedInterviews.length}
                </p>
                <p className="text-xs text-zinc-500">Completed</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Interview Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All ({interviews.length})
          </TabsTrigger>
          <TabsTrigger value="technical">
            Technical ({technicalInterviews.length})
          </TabsTrigger>
          <TabsTrigger value="behavioral">
            Behavioral ({behavioralInterviews.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedInterviews.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <InterviewList interviews={interviews} />
        </TabsContent>
        <TabsContent value="technical">
          <InterviewList interviews={technicalInterviews} />
        </TabsContent>
        <TabsContent value="behavioral">
          <InterviewList interviews={behavioralInterviews} />
        </TabsContent>
        <TabsContent value="completed">
          <InterviewList interviews={completedInterviews} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
