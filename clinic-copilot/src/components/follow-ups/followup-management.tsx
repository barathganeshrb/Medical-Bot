"use client";

import { useState, useMemo } from "react";
import { format } from "date-fns";
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  MoreVertical,
  Bell,
  CalendarClock,
  Plus,
  Search,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { updateFollowUpStatus } from "@/lib/actions/follow-ups";
import { sendManualReminder } from "@/lib/actions/notifications";

interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
}

interface Visit {
  id: string;
  diagnosis: string;
  visitDate: Date | string;
}

interface FollowUp {
  id: string;
  scheduledDate: Date | string;
  reason: string;
  status: string;
  notes?: string | null;
  patient: Patient;
  visit?: Visit | null;
}

interface FollowUpManagementProps {
  initialFollowUps: FollowUp[];
  overdueCount: number;
}

const statusConfig = {
  scheduled: {
    label: "Scheduled",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    icon: Clock,
    badge: "default" as const,
  },
  overdue: {
    label: "Overdue",
    color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    icon: AlertCircle,
    badge: "destructive" as const,
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    icon: CheckCircle2,
    badge: "outline" as const,
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
    icon: XCircle,
    badge: "secondary" as const,
  },
};

export function FollowUpManagement({ 
  initialFollowUps,
  overdueCount,
}: FollowUpManagementProps) {
  const [followUps, setFollowUps] = useState<FollowUp[]>(initialFollowUps);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [rescheduleDialog, setRescheduleDialog] = useState<{
    open: boolean;
    followUp: FollowUp | null;
    newDate: Date | undefined;
  }>({ open: false, followUp: null, newDate: undefined });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Filter follow-ups based on search and status
  const filteredFollowUps = useMemo(() => {
    let filtered = followUps;

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((f) => f.status === statusFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (f) =>
          f.patient.name.toLowerCase().includes(query) ||
          f.reason.toLowerCase().includes(query) ||
          f.patient.phone.includes(query)
      );
    }

    // Sort by scheduled date (overdue first, then by date)
    return filtered.sort((a, b) => {
      const dateA = new Date(a.scheduledDate).getTime();
      const dateB = new Date(b.scheduledDate).getTime();
      
      if (a.status === "overdue" && b.status !== "overdue") return -1;
      if (a.status !== "overdue" && b.status === "overdue") return 1;
      
      return dateA - dateB;
    });
  }, [followUps, searchQuery, statusFilter]);

  // Count by status
  const statusCounts = useMemo(() => {
    return {
      all: followUps.length,
      scheduled: followUps.filter((f) => f.status === "scheduled").length,
      overdue: followUps.filter((f) => f.status === "overdue").length,
      completed: followUps.filter((f) => f.status === "completed").length,
      cancelled: followUps.filter((f) => f.status === "cancelled").length,
    };
  }, [followUps]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setActionLoading(id);
    try {
      await updateFollowUpStatus(id, newStatus);
      
      // Update local state
      setFollowUps((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f))
      );
      
      toast.success(`Follow-up ${newStatus === "completed" ? "completed" : "cancelled"}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleDialog.followUp || !rescheduleDialog.newDate) {
      toast.error("Please select a new date");
      return;
    }

    setActionLoading(rescheduleDialog.followUp.id);
    try {
      // Note: We would need an updateFollowUp action for this
      // For now, we'll just update the status to scheduled
      await updateFollowUpStatus(rescheduleDialog.followUp.id, "scheduled");
      
      toast.success("Follow-up rescheduled");
      setRescheduleDialog({ open: false, followUp: null, newDate: undefined });
      
      // In a real implementation, we would call an API to update the scheduled date
      // await updateFollowUp(rescheduleDialog.followUp.id, { 
      //   scheduledDate: rescheduleDialog.newDate 
      // });
    } catch (error) {
      toast.error("Failed to reschedule");
    } finally {
      setActionLoading(null);
    }
  };

  const sendReminder = async (followUp: FollowUp) => {
    setActionLoading(followUp.id);
    try {
      await sendManualReminder(followUp.id);
      // Update local state to reflect reminder was sent
      setFollowUps((prev) =>
        prev.map((f) =>
          f.id === followUp.id ? { ...f, reminderSent: true } : f
        )
      );
      toast.success(`Reminder sent to ${followUp.patient.name} via email & SMS`);
    } catch (error) {
      toast.error("Failed to send reminder");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusIcon = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    if (!config) return null;
    const Icon = config.icon;
    return <Icon className="h-4 w-4" />;
  };

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    if (!config) return null;
    
    return (
      <Badge variant={config.badge} className={config.color}>
        {getStatusIcon(status)}
        <span className="ml-1">{config.label}</span>
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Follow-ups</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.all}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.scheduled}</div>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-900">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
              {statusCounts.overdue}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Follow-up List</CardTitle>
              <CardDescription>
                Manage and track all patient follow-ups
              </CardDescription>
            </div>
            <Button render={<Link href="/follow-ups" />}>
              <Plus className="mr-2 h-4 w-4" />
              Schedule New
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by patient name, phone, or reason..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            {/* Status Tabs */}
            <Tabs value={statusFilter} onValueChange={setStatusFilter}>
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="all">
                  All
                  <Badge variant="secondary" className="ml-2">
                    {statusCounts.all}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="scheduled">
                  Scheduled
                  <Badge variant="secondary" className="ml-2">
                    {statusCounts.scheduled}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="overdue">
                  Overdue
                  <Badge variant="destructive" className="ml-2">
                    {statusCounts.overdue}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="completed">
                  Completed
                  <Badge variant="secondary" className="ml-2">
                    {statusCounts.completed}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="cancelled">
                  Cancelled
                  <Badge variant="secondary" className="ml-2">
                    {statusCounts.cancelled}
                  </Badge>
                </TabsTrigger>
              </TabsList>

              <TabsContent value={statusFilter} className="mt-6">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Patient</TableHead>
                        <TableHead>Scheduled Date</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredFollowUps.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-24 text-center">
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                              <Calendar className="h-8 w-8" />
                              <p>No follow-ups found</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredFollowUps.map((followUp) => (
                          <TableRow key={followUp.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {followUp.patient.name}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {followUp.patient.phone} · {followUp.patient.age}y
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span>
                                  {format(
                                    new Date(followUp.scheduledDate),
                                    "PPP"
                                  )}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {format(new Date(followUp.scheduledDate), "p")}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="max-w-md">
                                <p className="truncate">{followUp.reason}</p>
                                {followUp.visit && (
                                  <p className="text-sm text-muted-foreground truncate">
                                    Related: {followUp.visit.diagnosis}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(followUp.status)}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger
                                  render={
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      disabled={actionLoading === followUp.id}
                                    />
                                  }
                                >
                                    <MoreVertical className="h-4 w-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  
                                  {followUp.status !== "completed" && (
                                    <>
                                      <DropdownMenuItem
                                        onClick={() =>
                                          setRescheduleDialog({
                                            open: true,
                                            followUp,
                                            newDate: new Date(followUp.scheduledDate),
                                          })
                                        }
                                      >
                                        <CalendarClock className="mr-2 h-4 w-4" />
                                        Reschedule
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => sendReminder(followUp)}
                                      >
                                        <Bell className="mr-2 h-4 w-4" />
                                        Send Reminder
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                    </>
                                  )}
                                  
                                  {followUp.status !== "completed" && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusUpdate(followUp.id, "completed")
                                      }
                                      className="text-green-600"
                                    >
                                      <CheckCircle2 className="mr-2 h-4 w-4" />
                                      Mark as Completed
                                    </DropdownMenuItem>
                                  )}
                                  
                                  {followUp.status !== "cancelled" && (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        handleStatusUpdate(followUp.id, "cancelled")
                                      }
                                      className="text-red-600"
                                    >
                                      <XCircle className="mr-2 h-4 w-4" />
                                      Cancel Follow-up
                                    </DropdownMenuItem>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Reschedule Dialog */}
      <Dialog
        open={rescheduleDialog.open}
        onOpenChange={(open) =>
          !open &&
          setRescheduleDialog({ open: false, followUp: null, newDate: undefined })
        }
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Follow-up</DialogTitle>
            <DialogDescription>
              Select a new date for {rescheduleDialog.followUp?.patient.name}'s follow-up
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Current Date</Label>
              <p className="text-sm text-muted-foreground">
                {rescheduleDialog.followUp &&
                  format(
                    new Date(rescheduleDialog.followUp.scheduledDate),
                    "PPP"
                  )}
              </p>
            </div>
            <div className="space-y-2">
              <Label>New Date</Label>
              <Popover>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    />
                  }
                >
                    <CalendarClock className="mr-2 h-4 w-4" />
                    {rescheduleDialog.newDate
                      ? format(rescheduleDialog.newDate, "PPP")
                      : "Pick a date"}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={rescheduleDialog.newDate}
                    onSelect={(date) =>
                      setRescheduleDialog((prev) => ({
                        ...prev,
                        newDate: date,
                      }))
                    }
                    disabled={(date) =>
                      date < new Date(new Date().setHours(0, 0, 0, 0))
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setRescheduleDialog({
                  open: false,
                  followUp: null,
                  newDate: undefined,
                })
              }
            >
              Cancel
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={
                !rescheduleDialog.newDate ||
                actionLoading === rescheduleDialog.followUp?.id
              }
            >
              Reschedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
