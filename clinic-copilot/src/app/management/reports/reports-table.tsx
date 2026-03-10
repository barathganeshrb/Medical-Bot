"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateReportStatus } from "@/lib/actions/reports";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Report {
  id: string;
  testName: string;
  labName: string | null;
  expectedDate: Date;
  receivedDate: Date | null;
  status: string;
  isAbnormal: boolean;
  notes: string | null;
  priority: string;
  createdAt: Date;
  patient: {
    id: string;
    name: string;
  };
  visit: {
    id: string;
  } | null;
}

interface ReportsTableProps {
  reports: Report[];
}

export function ReportsTable({ reports }: ReportsTableProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const isOverdue = (report: Report) => {
    return (
      report.status === "pending" && new Date(report.expectedDate) < new Date()
    );
  };

  const handleStatusUpdate = async (
    reportId: string,
    newStatus: string,
    isAbnormal?: boolean
  ) => {
    setLoadingId(reportId);
    try {
      await updateReportStatus(reportId, newStatus, isAbnormal);
      toast.success(`Report marked as ${newStatus}`);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update report"
      );
    } finally {
      setLoadingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "secondary",
      received: "default",
      reviewed: "outline",
    };

    return (
      <Badge variant={variants[status] || "default"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      low: "bg-gray-100 text-gray-800",
      normal: "bg-blue-100 text-blue-800",
      high: "bg-orange-100 text-orange-800",
      urgent: "bg-red-100 text-red-800",
    };

    return (
      <Badge className={colors[priority] || colors.normal}>
        {priority.charAt(0).toUpperCase() + priority.slice(1)}
      </Badge>
    );
  };

  if (reports.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        No reports found matching the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Test Name</TableHead>
            <TableHead>Lab</TableHead>
            <TableHead>Expected Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>Flags</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reports.map((report) => {
            const overdue = isOverdue(report);
            return (
              <TableRow
                key={report.id}
                className={overdue ? "bg-red-50 hover:bg-red-100" : ""}
              >
                <TableCell>
                  <div>
                    <div className="font-medium">{report.patient.name}</div>
                    <div className="text-xs text-muted-foreground">
                      ID: {report.patient.id.slice(0, 8)}
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="font-medium">{report.testName}</div>
                </TableCell>

                <TableCell>
                  <div className="text-sm text-muted-foreground">
                    {report.labName || "—"}
                  </div>
                </TableCell>

                <TableCell>
                  <div>
                    <div className={overdue ? "font-semibold text-red-600" : ""}>
                      {format(new Date(report.expectedDate), "MMM d, yyyy")}
                    </div>
                    {overdue && (
                      <div className="text-xs text-red-600 font-medium">
                        OVERDUE
                      </div>
                    )}
                    {report.receivedDate && (
                      <div className="text-xs text-muted-foreground">
                        Received: {format(new Date(report.receivedDate), "MMM d")}
                      </div>
                    )}
                  </div>
                </TableCell>

                <TableCell>{getStatusBadge(report.status)}</TableCell>

                <TableCell>{getPriorityBadge(report.priority)}</TableCell>

                <TableCell>
                  <div className="flex gap-1">
                    {report.isAbnormal && (
                      <Badge className="bg-orange-100 text-orange-800">
                        Abnormal
                      </Badge>
                    )}
                  </div>
                </TableCell>

                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={loadingId === report.id}
                        />
                      }
                    >
                        {loadingId === report.id ? "..." : "Actions"}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      
                      {report.status === "pending" && (
                        <>
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusUpdate(report.id, "received")
                            }
                          >
                            Mark as Received
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusUpdate(report.id, "reviewed")
                            }
                          >
                            Mark as Reviewed
                          </DropdownMenuItem>
                        </>
                      )}
                      
                      {report.status === "received" && (
                        <DropdownMenuItem
                          onClick={() =>
                            handleStatusUpdate(report.id, "reviewed")
                          }
                        >
                          Mark as Reviewed
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Flag Results</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      
                      {!report.isAbnormal ? (
                        <DropdownMenuItem
                          onClick={() =>
                            handleStatusUpdate(
                              report.id,
                              report.status,
                              true
                            )
                          }
                          className="text-orange-600"
                        >
                          Flag as Abnormal
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={() =>
                            handleStatusUpdate(
                              report.id,
                              report.status,
                              false
                            )
                          }
                        >
                          Remove Abnormal Flag
                        </DropdownMenuItem>
                      )}

                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() =>
                          router.push(`/patients/${report.patient.id}`)
                        }
                      >
                        View Patient
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
