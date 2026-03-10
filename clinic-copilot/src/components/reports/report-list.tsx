"use client";

import { useState, useMemo, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  FileText,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle,
  Clock,
  FileCheck,
  Eye,
} from "lucide-react";
import { format, formatDistanceToNow, isPast } from "date-fns";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ReportForm } from "@/components/reports/report-form";
import { ReportStatus, PriorityBadge } from "@/components/reports/report-status";
import { updateReportStatus } from "@/lib/actions/reports";
import { cn } from "@/lib/utils";

type Report = {
  id: string;
  patientId: string;
  visitId: string | null;
  testName: string;
  labName: string | null;
  expectedDate: Date;
  receivedDate: Date | null;
  status: string;
  isAbnormal: boolean;
  notes: string | null;
  priority: string;
  createdAt: Date;
  updatedAt: Date;
  patient: { id: string; name: string; phone: string };
  visit?: { id: string } | null;
};

interface ReportListProps {
  reports: Report[];
  overdueReports: Report[];
}

type TabValue = "all" | "pending" | "received" | "reviewed" | "overdue";
type SortField = "expectedDate" | "patientName";

export function ReportList({ reports, overdueReports }: ReportListProps) {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabValue>("all");
  const [sortField, setSortField] = useState<SortField>("expectedDate");
  const [sortAsc, setSortAsc] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [pendingAction, startTransition] = useTransition();

  const overdueIds = useMemo(
    () => new Set(overdueReports.map((r) => r.id)),
    [overdueReports]
  );

  const filtered = useMemo(() => {
    let list = [...reports];

    // Filter by tab
    if (activeTab === "overdue") {
      list = list.filter((r) => overdueIds.has(r.id));
    } else if (activeTab !== "all") {
      list = list.filter((r) => r.status === activeTab);
    }

    // Search
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (r) =>
          r.patient.name.toLowerCase().includes(q) ||
          r.testName.toLowerCase().includes(q) ||
          (r.labName && r.labName.toLowerCase().includes(q))
      );
    }

    // Sort
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "expectedDate") {
        cmp =
          new Date(a.expectedDate).getTime() -
          new Date(b.expectedDate).getTime();
      } else {
        cmp = a.patient.name.localeCompare(b.patient.name);
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [reports, activeTab, search, sortField, sortAsc, overdueIds]);

  const counts = useMemo(() => {
    const c = { all: reports.length, pending: 0, received: 0, reviewed: 0, overdue: overdueReports.length };
    for (const r of reports) {
      if (r.status === "pending") c.pending++;
      else if (r.status === "received") c.received++;
      else if (r.status === "reviewed") c.reviewed++;
    }
    return c;
  }, [reports, overdueReports]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleMarkReceived = (reportId: string) => {
    startTransition(async () => {
      try {
        await updateReportStatus(reportId, "received");
        toast.success("Report marked as received");
      } catch {
        toast.error("Failed to update report");
      }
    });
  };

  const handleMarkReviewed = (reportId: string) => {
    startTransition(async () => {
      try {
        await updateReportStatus(reportId, "reviewed");
        toast.success("Report marked as reviewed");
      } catch {
        toast.error("Failed to update report");
      }
    });
  };

  const handleToggleAbnormal = (reportId: string, isAbnormal: boolean) => {
    startTransition(async () => {
      try {
        await updateReportStatus(reportId, "received", isAbnormal);
        toast.success(
          isAbnormal ? "Report flagged as abnormal" : "Abnormal flag removed"
        );
      } catch {
        toast.error("Failed to update report");
      }
    });
  };

  const isOverdue = (report: Report) =>
    report.status === "pending" && isPast(new Date(report.expectedDate));

  const tabItems: { value: TabValue; label: string; count: number; icon: React.ElementType }[] = [
    { value: "all", label: "All", count: counts.all, icon: FileText },
    { value: "pending", label: "Pending", count: counts.pending, icon: Clock },
    { value: "received", label: "Received", count: counts.received, icon: FileCheck },
    { value: "reviewed", label: "Reviewed", count: counts.reviewed, icon: CheckCircle },
    { value: "overdue", label: "Overdue", count: counts.overdue, icon: AlertTriangle },
  ];

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground">
            {reports.length} total report{reports.length !== 1 ? "s" : ""}
            {overdueReports.length > 0 && (
              <span className="ml-1 text-red-600 dark:text-red-400">
                · {overdueReports.length} overdue
              </span>
            )}
          </p>
        </div>
        <Dialog open={formOpen} onOpenChange={setFormOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="size-4" />
            Add Report
          </DialogTrigger>
          <ReportForm onSuccess={() => setFormOpen(false)} />
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as TabValue)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            {tabItems.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                <tab.icon className="size-3.5" />
                {tab.label}
                {tab.count > 0 && (
                  <Badge
                    variant="secondary"
                    className={cn(
                      "ml-1 px-1.5 text-[10px]",
                      tab.value === "overdue" &&
                        tab.count > 0 &&
                        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                    )}
                  >
                    {tab.count}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search patient or test..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </Tabs>

      {/* Table */}
      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-12 text-center"
          >
            <FileText className="size-10 text-muted-foreground/50" />
            <div>
              <p className="font-medium">
                {activeTab === "overdue"
                  ? "No overdue reports"
                  : activeTab === "all"
                    ? "No reports found"
                    : `No ${activeTab} reports`}
              </p>
              <p className="text-sm text-muted-foreground">
                {search
                  ? "Try adjusting your search."
                  : activeTab === "overdue"
                    ? "All reports are on track!"
                    : "Add a report to start tracking lab results."}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-lg border"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button
                      className="inline-flex items-center gap-1"
                      onClick={() => toggleSort("patientName")}
                    >
                      Patient
                      <ArrowUpDown className="size-3" />
                    </button>
                  </TableHead>
                  <TableHead>Test Name</TableHead>
                  <TableHead className="hidden md:table-cell">Lab</TableHead>
                  <TableHead>
                    <button
                      className="inline-flex items-center gap-1"
                      onClick={() => toggleSort("expectedDate")}
                    >
                      Expected
                      <ArrowUpDown className="size-3" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    Received
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Priority
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    Abnormal
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {filtered.map((report, index) => (
                    <motion.tr
                      key={report.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: index * 0.03, duration: 0.2 }}
                      className={cn(
                        "border-b transition-colors hover:bg-muted/50",
                        isOverdue(report) && "bg-red-50/50 dark:bg-red-950/10"
                      )}
                    >
                      <TableCell className="font-medium">
                        {report.patient.name}
                      </TableCell>
                      <TableCell>{report.testName}</TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {report.labName || "—"}
                      </TableCell>
                      <TableCell>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger
                              render={
                                <span
                                  className={cn(
                                    isOverdue(report) &&
                                      "font-medium text-red-600 dark:text-red-400"
                                  )}
                                />
                              }
                            >
                              {format(new Date(report.expectedDate), "MMM d, yyyy")}
                              {isOverdue(report) && (
                                <AlertTriangle className="ml-1 inline size-3" />
                              )}
                            </TooltipTrigger>
                            <TooltipContent>
                              {isOverdue(report)
                                ? `Overdue by ${formatDistanceToNow(new Date(report.expectedDate))}`
                                : formatDistanceToNow(new Date(report.expectedDate), {
                                    addSuffix: true,
                                  })}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {report.receivedDate
                          ? format(new Date(report.receivedDate), "MMM d, yyyy")
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <ReportStatus status={report.status} />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <PriorityBadge priority={report.priority} />
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {report.isAbnormal ? (
                          <AlertTriangle className="size-4 text-red-600 dark:text-red-400" />
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {report.status === "pending" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              disabled={pendingAction}
                              onClick={() => handleMarkReceived(report.id)}
                            >
                              <FileCheck className="size-3" />
                              Received
                            </Button>
                          )}
                          {report.status === "received" && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                disabled={pendingAction}
                                onClick={() => handleMarkReviewed(report.id)}
                              >
                                <Eye className="size-3" />
                                Reviewed
                              </Button>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger
                                    render={
                                      <div className="flex items-center" />
                                    }
                                  >
                                    <Switch
                                      checked={report.isAbnormal}
                                      onCheckedChange={(checked) =>
                                        handleToggleAbnormal(
                                          report.id,
                                          !!checked
                                        )
                                      }
                                      className="scale-75"
                                      disabled={pendingAction}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    Flag as abnormal
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </>
                          )}
                          {report.status === "reviewed" && (
                            <Badge
                              variant="secondary"
                              className="text-[10px] text-green-700 dark:text-green-400"
                            >
                              <CheckCircle className="size-3" />
                              Done
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
