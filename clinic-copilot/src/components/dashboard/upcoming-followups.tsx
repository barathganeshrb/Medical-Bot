"use client";

import Link from "next/link";
import { format, isPast } from "date-fns";
import { motion } from "framer-motion";
import { CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface FollowUp {
  id: string;
  scheduledDate: string | Date;
  reason: string;
  status: string;
  patient: {
    id: string;
    name: string;
  };
}

interface UpcomingFollowUpsProps {
  followUps: FollowUp[];
  overdueFollowUps: FollowUp[];
}

function statusBadge(status: string, scheduledDate: Date) {
  if (status === "cancelled") {
    return <Badge variant="secondary">Cancelled</Badge>;
  }
  if (isPast(scheduledDate) && status !== "completed") {
    return <Badge variant="destructive">Overdue</Badge>;
  }
  return (
    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-400">
      Scheduled
    </Badge>
  );
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function UpcomingFollowUps({
  followUps,
  overdueFollowUps,
}: UpcomingFollowUpsProps) {
  const allFollowUps = [...overdueFollowUps, ...followUps];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="h-4 w-4 text-muted-foreground" />
            Upcoming Follow-ups
            {overdueFollowUps.length > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {overdueFollowUps.length} overdue
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allFollowUps.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CalendarClock className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No upcoming follow-ups
              </p>
              <p className="text-xs text-muted-foreground/70">
                All caught up!
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[300px]">
              <motion.div
                className="space-y-0 pr-4"
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                {allFollowUps.map((fu, index) => (
                  <motion.div key={fu.id} variants={item}>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <Link
                          href={`/patients/${fu.patient.id}`}
                          className="text-sm font-medium hover:underline"
                        >
                          {fu.patient.name}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {fu.reason}
                        </p>
                        <p className="text-xs text-muted-foreground/70">
                          {format(new Date(fu.scheduledDate), "MMM d, yyyy")}
                        </p>
                      </div>
                      {statusBadge(fu.status, new Date(fu.scheduledDate))}
                    </div>
                    {index < allFollowUps.length - 1 && <Separator />}
                  </motion.div>
                ))}
              </motion.div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
