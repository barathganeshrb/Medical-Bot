"use client";

import {
  CalendarCheck,
  FlaskConical,
  Pill,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const patientQuickActions = [
  {
    label: "Next appointment",
    query: "When is my next appointment?",
    icon: CalendarCheck,
  },
  {
    label: "Pending reports",
    query: "Do I have any pending lab reports?",
    icon: FlaskConical,
  },
  {
    label: "My prescriptions",
    query: "What medicines have I been prescribed?",
    icon: Pill,
  },
  {
    label: "Upcoming follow-ups",
    query: "When is my next follow-up?",
    icon: Clock,
  },
];

interface PatientQuickActionsProps {
  onSend: (message: string) => void;
}

export function PatientQuickActions({ onSend }: PatientQuickActionsProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-6 text-center">
      <p className="text-xs font-medium text-muted-foreground">
        Quick actions
      </p>
      <div className="grid grid-cols-2 gap-2">
        {patientQuickActions.map((action) => (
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
