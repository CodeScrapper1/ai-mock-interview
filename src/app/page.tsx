import Link from "next/link";
import { auth } from "@/lib/auth.config";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Brain, Sparkles, BarChart3, MessageSquare, Star, ArrowRight, Zap, Shield, Users } from "lucide-react";

export default async function Home() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Questions",
      description:
        "Intelligent questions tailored to your role, seniority, and industry. Never practice with generic questions again.",
    },
    {
      icon: MessageSquare,
      title: "Real-time Feedback",
      description:
        "Get instant, detailed feedback on your answers with scores, strengths, and areas for improvement.",
    },
    {
      icon: BarChart3,
      title: "Track Progress",
      description:
        "Monitor your improvement over time with detailed analytics and performance history.",
    },
    {
      icon: Star,
      title: "Technical & Behavioral",
      description:
        "Practice both technical and behavioral interviews with AI that adapts to your level.",
    },
    {
      icon: Zap,
      title: "Instant Evaluation",
      description:
        "Receive AI evaluations powered by Google Gemini in seconds. Know exactly where you stand.",
    },
    {
      icon: Shield,
      title: "Safe Practice",
      description:
        "Practice in a judgment-free environment. Make mistakes, learn, and improve at your own pace.",
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-zinc-950 dark:via-zinc-950 dark:to-indigo-950/30" />
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300">
              <Sparkles className="h-4 w-4" />
              AI-Powered Interview Practice
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-50">
              Ace Your Next Interview with{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                AI Coaching
              </span>
            </h1>
            <p className="mb-10 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
              Practice mock interviews with our AI interviewer, get instant
              feedback, and track your progress. Land your dream job with
              confidence.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="primary" asChild>
                <Link href="/register">
                  Start Practicing Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-zinc-500">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>Powered by Google Gemini</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Free to start</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Everything You Need to Succeed
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Our AI interviewer provides a comprehensive practice experience
              that helps you improve with every session.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-zinc-200 bg-white p-6 transition-all duration-200 hover:shadow-lg hover:border-indigo-200 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-indigo-800"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-zinc-100 px-4 py-20 dark:bg-zinc-900 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              How It Works
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Three simple steps to improve your interview skills.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose Your Interview",
                description:
                  "Select your target role, seniority level, and interview type. Our AI will generate relevant questions.",
              },
              {
                step: "02",
                title: "Practice with AI",
                description:
                  "Answer questions naturally. The AI interviewer adapts to your responses and asks follow-ups.",
              },
              {
                step: "03",
                title: "Get Detailed Feedback",
                description:
                  "Receive scores, strengths, and areas for improvement for each answer. Track your progress over time.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-lg">
                  {item.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Ready to Ace Your Interview?
          </h2>
          <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
            Join thousands of candidates who have improved their interview
            skills with MockAI. Start for free today.
          </p>
          <Button size="lg" variant="primary" asChild>
            <Link href="/register">
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 px-4 py-8 dark:border-zinc-800">
        <div className="mx-auto max-w-7xl text-center text-sm text-zinc-500">
          <p>&copy; {new Date().getFullYear()} MockAI. Built with Next.js & Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}
