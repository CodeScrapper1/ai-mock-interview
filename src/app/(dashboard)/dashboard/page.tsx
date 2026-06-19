import { auth } from "@/lib/auth.config";
import { getInterviewStats, getUserInterviews } from "@/actions/interview";
import StatsCard from "@/components/dashboard/StatsCard";
import InterviewList from "@/components/dashboard/InterviewList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Award,
  Brain,
  TrendingUp,
  Calendar,
  ArrowRight,
  BarChart3,
  CheckCircle,
  PlayCircle,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  const stats = await getInterviewStats();
  const interviews = await getUserInterviews();

  const completedInterviews = interviews.filter(
    (i: { status: string }) => i.status === "COMPLETED",
  );
  const inProgressInterviews = interviews.filter(
    (i: { status: string }) => i.status === "IN_PROGRESS",
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome back{session?.user?.name ? `, ${session.user.name}` : ""}!
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Here&apos;s an overview of your interview practice.
          </p>
        </div>
        <Button variant="primary" asChild>
          <Link href="/interview/new">
            New Interview
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Interviews"
          value={stats.totalInterviews}
          icon={Brain}
          variant="info"
        />
        <StatsCard
          title="Completed"
          value={stats.completedInterviews}
          icon={CheckCircle}
          variant="success"
        />
        <StatsCard
          title="Average Score"
          value={stats.averageScore > 0 ? `${stats.averageScore}%` : "N/A"}
          description={stats.completedInterviews > 0 ? "Across all completed interviews" : "Complete interviews to see score"}
          icon={Award}
          variant={stats.averageScore >= 70 ? "success" : stats.averageScore > 0 ? "warning" : "default"}
        />
        <StatsCard
          title="This Week"
          value={interviews              .filter(
                (i: { createdAt: Date | string }) =>
                  new Date(i.createdAt) >
                  new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
              ).length}
          icon={Calendar}
          variant="default"
        />
      </div>

      {/* Quick Actions */}
      {stats.totalInterviews === 0 && (
        <Card className="border-dashed border-indigo-300 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/30 dark:to-purple-950/30 dark:border-indigo-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-900/30">
              <PlayCircle className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Start Your First Interview
            </h2>
            <p className="mb-6 max-w-md text-center text-sm text-zinc-600 dark:text-zinc-400">
              Practice with our AI interviewer, get instant feedback, and track
              your improvement over time.
            </p>
            <Button variant="primary" size="lg" asChild>
              <Link href="/interview/new">
                Configure Your Interview
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Interview Type Distribution */}
      {stats.totalInterviews > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Interview Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Technical",
                  count: stats.interviewsByType.TECHNICAL,
                  color: "bg-blue-500",
                  bg: "bg-blue-50 dark:bg-blue-900/20",
                  text: "text-blue-700 dark:text-blue-400",
                },
                {
                  label: "Behavioral",
                  count: stats.interviewsByType.BEHAVIORAL,
                  color: "bg-purple-500",
                  bg: "bg-purple-50 dark:bg-purple-900/20",
                  text: "text-purple-700 dark:text-purple-400",
                },
                {
                  label: "Mixed",
                  count: stats.interviewsByType.MIXED,
                  color: "bg-indigo-500",
                  bg: "bg-indigo-50 dark:bg-indigo-900/20",
                  text: "text-indigo-700 dark:text-indigo-400",
                },
              ].map((type) => (
                <div
                  key={type.label}
                  className={`rounded-xl ${type.bg} p-4 text-center`}
                >
                  <p className={`text-2xl font-bold ${type.text}`}>
                    {type.count}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {type.label}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* In Progress */}
      {inProgressInterviews.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              In Progress
            </h2>
          </div>
          <InterviewList interviews={inProgressInterviews} />
        </div>
      )}

      {/* Recent Interviews */}
      {completedInterviews.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Recent Interviews
            </h2>
            {interviews.length > 5 && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/history">
                  View all
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
          <InterviewList interviews={completedInterviews.slice(0, 5)} />
        </div>
      )}
    </div>
  );
}
