"use client";

import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  createdAt?: Date;
}

export function ChatMessage({ role, content, createdAt }: ChatMessageProps) {
  const isUser = role === "user";

  // Simple markdown-like rendering
  const renderContent = (text: string) => {
    return text.split("\n").map((line, i) => {
      // Bold
      let processed: React.ReactNode = line.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
      );
      // List items
      if (line.startsWith("- ") || line.startsWith("• ")) {
        processed = line.slice(2);
        return (
          <li key={i} className="ml-4 list-disc">
            <span dangerouslySetInnerHTML={{ __html: processed as string }} />
          </li>
        );
      }
      // Numbered lists
      const numberedMatch = line.match(/^(\d+)\.\s(.+)/);
      if (numberedMatch) {
        return (
          <li key={i} className="ml-4 list-decimal">
            <span
              dangerouslySetInnerHTML={{
                __html: numberedMatch[2].replace(
                  /\*\*(.*?)\*\*/g,
                  "<strong>$1</strong>"
                ),
              }}
            />
          </li>
        );
      }
      if (!line.trim()) return <br key={i} />;
      return (
        <p
          key={i}
          dangerouslySetInnerHTML={{
            __html: processed as string,
          }}
        />
      );
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <Bot className="size-4 text-primary" />
        </div>
      )}

      <div className="flex max-w-[80%] flex-col gap-1">
        <div
          className={cn(
            "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
            isUser
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "bg-muted rounded-bl-md"
          )}
        >
          <div className="space-y-1 [&>li]:text-[13px] [&>p]:text-[13px]">
            {renderContent(content)}
          </div>
        </div>
        {createdAt && (
          <span
            className={cn(
              "text-[10px] text-muted-foreground",
              isUser ? "text-right" : "text-left"
            )}
          >
            {format(createdAt, "h:mm a")}
          </span>
        )}
      </div>

      {isUser && (
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary">
          <User className="size-4 text-primary-foreground" />
        </div>
      )}
    </motion.div>
  );
}
