"use client";

import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, CheckCircle, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const statusConfig: Record<
  string,
  { label: string; className: string; icon: React.ElementType }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    icon: Clock,
  },
  received: {
    label: "Received",
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    icon: FileCheck,
  },
  reviewed: {
    label: "Reviewed",
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    icon: CheckCircle,
  },
};

const priorityConfig: Record<string, { label: string; className: string }> = {
  low: {
    label: "Low",
    className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  },
  normal: {
    label: "Normal",
    className: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
  },
  high: {
    label: "High",
    className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  },
  urgent: {
    label: "Urgent",
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
};

interface ReportStatusProps {
  status: string;
  priority?: string;
  isAbnormal?: boolean;
  showPriority?: boolean;
  showAbnormal?: boolean;
}

export function ReportStatus({
  status,
  priority,
  isAbnormal,
  showPriority = false,
  showAbnormal = false,
}: ReportStatusProps) {
  const s = statusConfig[status] ?? statusConfig.pending;
  const StatusIcon = s.icon;

  return (
    <div className="flex items-center gap-1.5">
      <Badge
        variant="outline"
        className={cn("gap-1 border-transparent", s.className)}
      >
        <StatusIcon className="size-3" />
        {s.label}
      </Badge>

      {showPriority && priority && priority !== "normal" && (
        <Badge
          variant="outline"
          className={cn(
            "border-transparent",
            priorityConfig[priority]?.className
          )}
        >
          {priorityConfig[priority]?.label}
        </Badge>
      )}

      {showAbnormal && isAbnormal && (
        <Badge
          variant="outline"
          className="gap-1 border-transparent bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
        >
          <AlertTriangle className="size-3" />
          Abnormal
        </Badge>
      )}
    </div>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const p = priorityConfig[priority] ?? priorityConfig.normal;
  return (
    <Badge
      variant="outline"
      className={cn("border-transparent", p.className)}
    >
      {p.label}
    </Badge>
  );
}
