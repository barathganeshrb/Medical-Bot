"use client";

import Link from "next/link";
import { format, isPast } from "date-fns";
import { motion } from "framer-motion";
import { FileWarning } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface Report {
  id: string;
  testName: string;
  expectedDate: string | Date;
  status: string;
  isAbnormal: boolean;
  patient: {
    id: string;
    name: string;
  };
}

interface PendingReportsWidgetProps {
  pendingReports: Report[];
  overdueReports: Report[];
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

export function PendingReportsWidget({
  pendingReports,
  overdueReports,
}: PendingReportsWidgetProps) {
  const overdueIds = new Set(overdueReports.map((r) => r.id));
  const nonOverduePending = pendingReports.filter((r) => !overdueIds.has(r.id));
  const allReports = [...overdueReports, ...nonOverduePending];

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
            <FileWarning className="h-4 w-4 text-muted-foreground" />
            Pending Reports
            {overdueReports.length > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {overdueReports.length} overdue
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileWarning className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No pending reports
              </p>
              <p className="text-xs text-muted-foreground/70">
                All reports are up to date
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
                {allReports.map((report, index) => {
                  const isOverdue = isPast(new Date(report.expectedDate));
                  return (
                    <motion.div key={report.id} variants={item}>
                      <div className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <Link
                            href={`/patients/${report.patient.id}`}
                            className="text-sm font-medium hover:underline"
                          >
                            {report.patient.name}
                          </Link>
                          <p className="truncate text-xs text-muted-foreground">
                            {report.testName}
                          </p>
                          <p className="text-xs text-muted-foreground/70">
                            Expected:{" "}
                            {format(
                              new Date(report.expectedDate),
                              "MMM d, yyyy"
                            )}
                          </p>
                        </div>
                        {isOverdue ? (
                          <Badge variant="destructive">Overdue</Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 dark:bg-yellow-900/40 dark:text-yellow-400">
                            Pending
                          </Badge>
                        )}
                      </div>
                      {index < allReports.length - 1 && <Separator />}
                    </motion.div>
                  );
                })}
              </motion.div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
