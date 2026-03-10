"use client";

import {
  CalendarCheck,
  FlaskConical,
  Users,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const quickActions = [
  {
    label: "Due follow-ups",
    query: "What follow-ups are due this week?",
    icon: CalendarCheck,
  },
  {
    label: "Overdue reports",
    query: "Show overdue lab reports",
    icon: FlaskConical,
  },
  {
    label: "Today's patients",
    query: "How many patients visited today?",
    icon: Users,
  },
  {
    label: "Clinic summary",
    query: "Summarize today's clinic activity",
    icon: Activity,
  },
];

interface QuickActionsProps {
  onSend: (message: string) => void;
}

export function QuickActions({ onSend }: QuickActionsProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-6 text-center">
      <p className="text-xs font-medium text-muted-foreground">
        Quick actions
      </p>
      <div className="grid grid-cols-2 gap-2">
        {quickActions.map((action) => (
          <Button
            key={action.query}
            variant="outline"
            size="sm"
            className="h-auto gap-1.5 whitespace-normal px-3 py-2 text-xs"
            onClick={() => onSend(action.query)}
          >
            <action.icon className="size-3.5 shrink-0" />
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
