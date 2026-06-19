"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Sparkles, Loader2 } from "lucide-react";

interface AnswerInputProps {
  questionId: string;
  question: string;
  onSubmit: (questionId: string, answer: string) => Promise<void>;
  disabled?: boolean;
}

export default function AnswerInput({
  questionId,
  question,
  onSubmit,
  disabled = false,
}: AnswerInputProps) {
  const [answer, setAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [questionId]);

  const handleSubmit = async () => {
    if (!answer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSubmit(questionId, answer.trim());
      setAnswer("");
    } catch (error) {
      console.error("Failed to submit answer:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <Card className="border-indigo-200 dark:border-indigo-800">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-indigo-600" />
          Your Answer
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          ref={textareaRef}
          placeholder="Type your answer here... (Cmd+Enter to submit)"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isSubmitting}
          className="min-h-[160px] resize-y"
        />
      </CardContent>
      <CardFooter className="flex justify-between border-t border-zinc-100 pt-4 dark:border-zinc-800">
        <p className="text-xs text-zinc-400">
          Press <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900">⌘</kbd> + <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-xs font-medium dark:border-zinc-700 dark:bg-zinc-900">↵</kbd> to submit
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={handleSubmit}
          disabled={!answer.trim() || isSubmitting || disabled}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              Evaluating...
            </>
          ) : (
            <>
              Submit Answer
              <Send className="ml-1 h-4 w-4" />
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
