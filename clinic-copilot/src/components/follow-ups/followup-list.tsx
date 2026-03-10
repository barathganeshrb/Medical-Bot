"use client";

import { useState, useMemo, useCallback } from "react";
import { format, formatDistanceToNow, isPast, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

import { updateFollowUpStatus } from "@/lib/actions/follow-ups";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type FollowUpStatus = "scheduled" | "completed" | "overdue" | "cancelled";

interface FollowUp {
  id: string;
  scheduledDate: string | Date;
  reason: string;
  status: string;
  notes?: string | null;
  patient: { id: string; name: string; phone: string };
  visit?: { id: string; diagnosis: string } | null;
}

interface FollowUpListProps {
  initialFollowUps: FollowUp[];
  overdueFollowUps: FollowUp[];
}

const statusConfig: Record<
  FollowUpStatus,
  { label: string; color: string; icon: typeof CalendarCheck }
> = {
  scheduled: { label: "Scheduled", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300", icon: CalendarCheck },
  completed: { label: "Completed", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300", icon: CheckCircle2 },
  overdue: { label: "Overdue", color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300", icon: AlertTriangle },
  cancelled: { label: "Cancelled", color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300", icon: XCircle },
};

function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status as FollowUpStatus] ?? statusConfig.scheduled;
  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${config.color}`}>
      <Icon className="h-3 w-3" />
      {config.label}
    </span>
  );
}

export function FollowUpList({ initialFollowUps, overdueFollowUps }: FollowUpListProps) {
  const [followUps, setFollowUps] = useState<FollowUp[]>(() => {
    // Merge overdue status into the list
    const overdueIds = new Set(overdueFollowUps.map((f) => f.id));
    return initialFollowUps.map((f) =>
      overdueIds.has(f.id) && f.status === "scheduled"
        ? { ...f, status: "overdue" }
        : f
    );
  });
  const [activeTab, setActiveTab] = useState("all");
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (activeTab === "all") return followUps;
    return followUps.filter((f) => f.status === activeTab);
  }, [followUps, activeTab]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: followUps.length };
    for (const f of followUps) {
      c[f.status] = (c[f.status] || 0) + 1;
    }
    return c;
  }, [followUps]);

  const handleComplete = useCallback(async (id: string) => {
    setLoadingId(id);
    try {
      await updateFollowUpStatus(id, "completed");
      setFollowUps((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: "completed" } : f))
      );
      toast.success("Follow-up marked as completed");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setLoadingId(null);
    }
  }, []);

  const handleCancel = useCallback(async () => {
    if (!cancelId) return;
    setLoadingId(cancelId);
    try {
      await updateFollowUpStatus(cancelId, "cancelled");
      setFollowUps((prev) =>
        prev.map((f) => (f.id === cancelId ? { ...f, status: "cancelled" } : f))
      );
      toast.success("Follow-up cancelled");
    } catch {
      toast.error("Failed to cancel follow-up");
    } finally {
      setLoadingId(null);
      setCancelId(null);
    }
  }, [cancelId]);

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all" className="gap-1.5">
            <Filter className="h-3.5 w-3.5" />
            All {counts.all ? `(${counts.all})` : ""}
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="gap-1.5">
            <CalendarCheck className="h-3.5 w-3.5" />
            Scheduled {counts.scheduled ? `(${counts.scheduled})` : ""}
          </TabsTrigger>
          <TabsTrigger value="overdue" className="gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Overdue {counts.overdue ? `(${counts.overdue})` : ""}
          </TabsTrigger>
          <TabsTrigger value="completed" className="gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed {counts.completed ? `(${counts.completed})` : ""}
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="gap-1.5">
            <XCircle className="h-3.5 w-3.5" />
            Cancelled {counts.cancelled ? `(${counts.cancelled})` : ""}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-2 py-16 text-center"
          >
            <Clock className="h-10 w-10 text-muted-foreground/40" />
            <p className="font-medium">No follow-ups</p>
            <p className="text-sm text-muted-foreground">
              {activeTab === "all"
                ? "No follow-ups have been scheduled yet."
                : `No ${activeTab} follow-ups found.`}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {filtered.map((followUp, index) => {
              const date =
                typeof followUp.scheduledDate === "string"
                  ? new Date(followUp.scheduledDate)
                  : followUp.scheduledDate;

              const isOverdue =
                followUp.status === "scheduled" && isPast(date) && !isToday(date);
              const isActive =
                followUp.status === "scheduled" || followUp.status === "overdue";

              return (
                <motion.div
                  key={followUp.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <Card
                    className={isOverdue ? "border-red-200 dark:border-red-900" : ""}
                  >
                    <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">
                            {followUp.patient.name}
                          </span>
                          <StatusBadge
                            status={isOverdue ? "overdue" : followUp.status}
                          />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {followUp.reason}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarCheck className="h-3 w-3" />
                            {format(date, "PPP")}
                          </span>
                          <span>
                            {isPast(date)
                              ? `${formatDistanceToNow(date)} ago`
                              : `in ${formatDistanceToNow(date)}`}
                          </span>
                          {followUp.visit?.diagnosis && (
                            <Badge variant="outline" className="text-xs">
                              {followUp.visit.diagnosis}
                            </Badge>
                          )}
                        </div>
                        {followUp.notes && (
                          <p className="text-xs text-muted-foreground italic">
                            {followUp.notes}
                          </p>
                        )}
                      </div>

                      {isActive && (
                        <div className="flex gap-2 sm:flex-shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={loadingId === followUp.id}
                            onClick={() => handleComplete(followUp.id)}
                          >
                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            disabled={loadingId === followUp.id}
                            onClick={() => setCancelId(followUp.id)}
                          >
                            <XCircle className="mr-1.5 h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation */}
      <AlertDialog open={!!cancelId} onOpenChange={() => setCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Follow-Up?</AlertDialogTitle>
            <AlertDialogDescription>
              This will mark the follow-up as cancelled. You can still view it in
              the cancelled tab.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancel}>
              Cancel Follow-Up
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
