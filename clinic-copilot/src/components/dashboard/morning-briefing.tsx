"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import { Sun } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MorningBriefingProps {
  todayVisitsCount: number;
  overdueFollowUpsCount: number;
  pendingReportsCount: number;
}

export function MorningBriefing({
  todayVisitsCount,
  overdueFollowUpsCount,
  pendingReportsCount,
}: MorningBriefingProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="overflow-hidden border-0 ring-0">
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 dark:from-amber-950/30 dark:via-orange-950/20 dark:to-yellow-950/30">
          <CardContent className="flex items-center gap-4 py-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
              <Sun className="h-6 w-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-tight">
                {greeting}, Doctor
              </h2>
              <p className="text-sm text-muted-foreground">
                {format(new Date(), "EEEE, MMMM d, yyyy")}
              </p>
              <p className="text-sm text-muted-foreground">
                You have{" "}
                <span className="font-medium text-foreground">
                  {todayVisitsCount} appointment{todayVisitsCount !== 1 && "s"}
                </span>{" "}
                today,{" "}
                <span className="font-medium text-orange-600 dark:text-orange-400">
                  {overdueFollowUpsCount} overdue follow-up
                  {overdueFollowUpsCount !== 1 && "s"}
                </span>
                , and{" "}
                <span className="font-medium text-yellow-600 dark:text-yellow-400">
                  {pendingReportsCount} pending report
                  {pendingReportsCount !== 1 && "s"}
                </span>
                .
              </p>
            </div>
          </CardContent>
        </div>
      </Card>
    </motion.div>
  );
}
