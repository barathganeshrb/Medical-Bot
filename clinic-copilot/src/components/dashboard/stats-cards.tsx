"use client";

import { motion } from "framer-motion";
import { Users, Activity, CalendarClock, AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatsCardsProps {
  totalPatients: number;
  visitsThisWeek: number;
  pendingFollowUps: number;
  overdueReports: number;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function StatsCards({
  totalPatients,
  visitsThisWeek,
  pendingFollowUps,
  overdueReports,
}: StatsCardsProps) {
  const stats = [
    {
      label: "Total Patients",
      value: totalPatients,
      icon: Users,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-100 dark:bg-blue-900/40",
      trend: "All time",
    },
    {
      label: "Visits This Week",
      value: visitsThisWeek,
      icon: Activity,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-100 dark:bg-emerald-900/40",
      trend: "Last 7 days",
    },
    {
      label: "Pending Follow-ups",
      value: pendingFollowUps,
      icon: CalendarClock,
      color: "text-orange-600 dark:text-orange-400",
      bg: "bg-orange-100 dark:bg-orange-900/40",
      trend: "Upcoming",
    },
    {
      label: "Overdue Reports",
      value: overdueReports,
      icon: AlertTriangle,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-100 dark:bg-red-900/40",
      trend: "Needs attention",
    },
  ];

  return (
    <motion.div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-50px" }}
    >
      {stats.map((stat) => (
        <motion.div key={stat.label} variants={item}>
          <Card>
            <CardContent className="flex items-center gap-4 py-4">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}
              >
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="text-xs text-muted-foreground/70">{stat.trend}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
