import { auth } from "@/lib/auth.config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/actions/interview";
import { User, Mail, Shield, LogOut, ExternalLink } from "lucide-react";
import Link from "next/link";

export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return null;
  }

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Manage your account settings and preferences.
        </p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5 text-indigo-600" />
            Profile
          </CardTitle>
          <CardDescription>
            Your personal information and account details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user.image ?? ""} alt={user.name ?? ""} />
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {user.name}
              </p>
              <p className="text-sm text-zinc-500">{user.email}</p>
            </div>
          </div>
          <Separator />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-zinc-400" />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  Email
                </span>
              </div>
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                {user.email}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="h-4 w-4 text-zinc-400" />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  Account Type
                </span>
              </div>
              <Badge variant="secondary">Free</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-zinc-400" />
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  User ID
                </span>
              </div>
              <span className="text-xs font-mono text-zinc-500">
                {user.id?.slice(0, 12)}...
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-red-600 dark:text-red-400">
            <LogOut className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Destructive actions that cannot be undone
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 dark:bg-red-950/20">
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                Sign Out
              </p>
              <p className="text-xs text-zinc-500">
                Sign out of your account on this device
              </p>
            </div>
            <form action={logoutUser}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30"
              >
                <LogOut className="mr-1 h-4 w-4" />
                Sign Out
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">About MockAI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-zinc-500">
          <p>
            MockAI uses AI to generate realistic interview questions and provide
            instant feedback on your answers.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <Link
              href="https://nextjs.org"
              target="_blank"
              className="flex items-center gap-1 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
            >
              Built with Next.js
              <ExternalLink className="h-3 w-3" />
            </Link>
            <span>v1.0.0</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
