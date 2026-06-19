"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Brain, Code2, MessageSquare, ArrowRight, Sparkles } from "lucide-react";
import { createInterview } from "@/actions/interview";
import type { InterviewType } from "@/types";

const roles = [
  "Software Engineer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "DevOps Engineer",
  "Data Scientist",
  "Product Manager",
  "Project Manager",
  "UX Designer",
  "Engineering Manager",
  "Tech Lead",
  "QA Engineer",
  "System Architect",
  "Machine Learning Engineer",
  "Mobile Developer",
];

const seniorityLevels = [
  "Entry Level",
  "Junior",
  "Mid-Level",
  "Senior",
  "Staff",
  "Principal",
  "Lead",
];

const interviewTypes: { value: InterviewType; label: string; icon: typeof Code2; description: string }[] = [
  {
    value: "TECHNICAL",
    label: "Technical",
    icon: Code2,
    description: "Algorithms, system design, and technical concepts",
  },
  {
    value: "BEHAVIORAL",
    label: "Behavioral",
    icon: MessageSquare,
    description: "Soft skills, leadership, and situational questions",
  },
  {
    value: "MIXED",
    label: "Mixed",
    icon: Sparkles,
    description: "Combination of technical and behavioral questions",
  },
];

export default function NewInterviewPage() {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [seniority, setSeniority] = useState("Mid-Level");
  const [type, setType] = useState<InterviewType>("MIXED");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError("");

    const finalRole = role === "custom" ? customRole : role;

    if (!finalRole) {
      setError("Please select or enter a role");
      setIsCreating(false);
      return;
    }

    try {
      const interview = await createInterview({
        type,
        role: finalRole,
        seniority,
      });

      router.push(`/interview/${interview.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create interview");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Configure Your Interview
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Customize your practice session to match your target role.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Interview Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Brain className="h-5 w-5 text-indigo-600" />
              Interview Type
            </CardTitle>
            <CardDescription>
              Choose the type of interview you want to practice
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              {interviewTypes.map((interviewType) => {
                const Icon = interviewType.icon;
                const isSelected = type === interviewType.value;
                return (
                  <button
                    key={interviewType.value}
                    type="button"
                    onClick={() => setType(interviewType.value)}
                    className={`flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-all ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/30"
                        : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                        {interviewType.label}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {interviewType.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Role Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Code2 className="h-5 w-5 text-indigo-600" />
              Position Details
            </CardTitle>
            <CardDescription>
              Select your target role and experience level
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="role">Target Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select a role..." />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Other (custom)</SelectItem>
                </SelectContent>
              </Select>
              {role === "custom" && (
                <Input
                  placeholder="Enter your target role"
                  value={customRole}
                  onChange={(e) => setCustomRole(e.target.value)}
                  className="mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="seniority">Seniority Level</Label>
              <Select value={seniority} onValueChange={setSeniority}>
                <SelectTrigger id="seniority">
                  <SelectValue placeholder="Select seniority..." />
                </SelectTrigger>
                <SelectContent>
                  {seniorityLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Interview...
              </>
            ) : (
              <>
                Start Interview
                <ArrowRight className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
