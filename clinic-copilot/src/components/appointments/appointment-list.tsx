"use client";

import { useState, useTransition } from "react";
import { format, formatDistanceToNow, isPast } from "date-fns";
import {
  Calendar,
  Check,
  Clock,
  Edit,
  User,
  X,
  Stethoscope,
  MoreHorizontal,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppointmentForm } from "./appointment-form";
import {
  cancelAppointment,
  completeAppointment,
} from "@/lib/actions/appointments";

interface Appointment {
  id: string;
  patient: { id: string; name: string };
  doctor?: { id: string; name: string } | null;
  dateTime: Date;
  duration: number;
  reason: string;
  status: string;
  notes?: string | null;
}

interface AppointmentListProps {
  appointments: Appointment[];
  patients: Array<{ id: string; name: string }>;
  doctors: Array<{ id: string; name: string }>;
  onUpdate?: () => void;
}

const statusConfig = {
  scheduled: { label: "Scheduled", variant: "default" as const, color: "bg-blue-100 text-blue-800" },
  completed: { label: "Completed", variant: "secondary" as const, color: "bg-green-100 text-green-800" },
  cancelled: { label: "Cancelled", variant: "destructive" as const, color: "bg-red-100 text-red-800" },
};

export function AppointmentList({
  appointments,
  patients,
  doctors,
  onUpdate,
}: AppointmentListProps) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filteredAppointments = appointments.filter((apt) => {
    if (filterStatus === "all") return true;
    return apt.status === filterStatus;
  });

  const handleComplete = (appointmentId: string) => {
    startTransition(async () => {
      const result = await completeAppointment(appointmentId);
      if (result.success) {
        toast.success("Appointment marked as completed");
        onUpdate?.();
      } else {
        toast.error(result.error || "Failed to complete appointment");
      }
    });
  };

  const handleCancel = (appointmentId: string) => {
    startTransition(async () => {
      const result = await cancelAppointment(appointmentId);
      if (result.success) {
        toast.success("Appointment cancelled successfully");
        setCancellingId(null);
        onUpdate?.();
      } else {
        toast.error(result.error || "Failed to cancel appointment");
      }
    });
  };

  const getStatusBadge = (status: string) => {
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;
    return (
      <Badge variant={config.variant} className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const statusCounts = {
    all: appointments.length,
    scheduled: appointments.filter((a) => a.status === "scheduled").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <Tabs value={filterStatus} onValueChange={setFilterStatus}>
          <TabsList>
            <TabsTrigger value="all">
              All <span className="ml-1 text-xs">({statusCounts.all})</span>
            </TabsTrigger>
            <TabsTrigger value="scheduled">
              Scheduled <span className="ml-1 text-xs">({statusCounts.scheduled})</span>
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed <span className="ml-1 text-xs">({statusCounts.completed})</span>
            </TabsTrigger>
            <TabsTrigger value="cancelled">
              Cancelled <span className="ml-1 text-xs">({statusCounts.cancelled})</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <AppointmentForm
          patients={patients}
          doctors={doctors}
          onSuccess={onUpdate}
        />
      </div>

      {/* Table View */}
      <Card>
        <CardHeader>
          <CardTitle>Appointments</CardTitle>
          <CardDescription>
            Manage and track patient appointments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAppointments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No appointments found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {filterStatus === "all"
                  ? "Get started by creating a new appointment"
                  : `No ${filterStatus} appointments`}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map((appointment) => {
                    const isOverdue =
                      appointment.status === "scheduled" &&
                      isPast(new Date(appointment.dateTime));

                    return (
                      <TableRow
                        key={appointment.id}
                        className={isOverdue ? "bg-red-50/50" : ""}
                      >
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {format(new Date(appointment.dateTime), "MMM d, yyyy")}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(appointment.dateTime), "h:mm a")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(appointment.dateTime), {
                                addSuffix: true,
                              })}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{appointment.patient.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {appointment.doctor ? (
                            <div className="flex items-center gap-2">
                              <Stethoscope className="h-4 w-4 text-muted-foreground" />
                              <span>{appointment.doctor.name}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              Not assigned
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[200px]">
                            <p className="truncate">{appointment.reason}</p>
                            {appointment.notes && (
                              <p className="text-xs text-muted-foreground truncate">
                                {appointment.notes}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{appointment.duration} min</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {getStatusBadge(appointment.status)}
                            {isOverdue && (
                              <Badge variant="destructive" className="text-xs">
                                Overdue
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
                                  disabled={isPending}
                                />
                              }
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {appointment.status === "scheduled" && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() => handleComplete(appointment.id)}
                                  >
                                    <Check className="mr-2 h-4 w-4" />
                                    Mark Complete
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                </>
                              )}
                              <AppointmentForm
                                patients={patients}
                                doctors={doctors}
                                appointment={{
                                  ...appointment,
                                  patientId: appointment.patient.id,
                                  doctorId: appointment.doctor?.id || null,
                                  dateTime: new Date(appointment.dateTime),
                                  notes: appointment.notes || null,
                                }}
                                trigger={
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                  </DropdownMenuItem>
                                }
                                onSuccess={onUpdate}
                              />
                              {appointment.status === "scheduled" && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    className="text-red-600"
                                    onClick={() => setCancellingId(appointment.id)}
                                  >
                                    <X className="mr-2 h-4 w-4" />
                                    Cancel
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog
        open={cancellingId !== null}
        onOpenChange={(open) => !open && setCancellingId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Appointment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this appointment? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => cancellingId && handleCancel(cancellingId)}
              disabled={isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {isPending ? "Cancelling..." : "Yes, Cancel Appointment"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
