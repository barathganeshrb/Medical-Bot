"use client";

import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import { ActivityIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Visit {
  id: string;
  visitDate: string | Date;
  diagnosis: string;
  patient: {
    id: string;
    name: string;
  };
}

interface ActivityFeedProps {
  recentVisits: Visit[];
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export function ActivityFeed({ recentVisits }: ActivityFeedProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ActivityIcon className="h-4 w-4 text-muted-foreground" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentVisits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ActivityIcon className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No recent activity
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[350px]">
              <motion.div
                className="space-y-1 pr-4"
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
              >
                {recentVisits.map((visit, index) => (
                  <motion.div
                    key={visit.id}
                    variants={item}
                    className="relative flex gap-3 py-3"
                  >
                    {/* Timeline connector */}
                    <div className="flex flex-col items-center">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      {index < recentVisits.length - 1 && (
                        <div className="w-px grow bg-border" />
                      )}
                    </div>
                    {/* Content */}
                    <div className="min-w-0 pb-2">
                      <Link
                        href={`/patients/${visit.patient.id}`}
                        className="text-sm font-medium hover:underline"
                      >
                        {visit.patient.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {visit.diagnosis}
                      </p>
                      <p className="text-xs text-muted-foreground/70">
                        {formatDistanceToNow(new Date(visit.visitDate), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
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
