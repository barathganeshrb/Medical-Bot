"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { cancelAppointment } from "@/lib/actions/appointments";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  User,
  FileText,
  X,
  Loader2,
} from "lucide-react";

interface Appointment {
  id: string;
  dateTime: Date;
  duration: number;
  reason: string;
  status: string;
  notes: string | null;
  doctor: {
    id: string;
    name: string | null;
    email: string;
  } | null;
}

interface AppointmentsListProps {
  appointments: Appointment[];
  showCancel: boolean;
}

export function AppointmentsList({
  appointments,
  showCancel,
}: AppointmentsListProps) {
  const router = useRouter();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const handleCancel = async (appointmentId: string) => {
    setCancellingId(appointmentId);

    try {
      const result = await cancelAppointment(appointmentId);

      if (result.success) {
        toast.success("Appointment cancelled successfully");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to cancel appointment");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      scheduled: "default",
      completed: "secondary",
      cancelled: "destructive",
    };

    return (
      <Badge variant={variants[status] || "outline"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {appointments.map((appointment) => (
        <Card key={appointment.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <CardTitle className="text-lg">
                  {appointment.reason}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  {getStatusBadge(appointment.status)}
                </CardDescription>
              </div>
              {showCancel && appointment.status === "scheduled" && (
                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={cancellingId === appointment.id}
                        className="h-8 w-8 p-0"
                      />
                    }
                  >
                      {cancellingId === appointment.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <X className="h-4 w-4" />
                      )}
                      <span className="sr-only">Cancel appointment</span>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel Appointment?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to cancel this appointment? This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Appointment</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleCancel(appointment.id)}
                        className="bg-destructive hover:bg-destructive/90"
                      >
                        Cancel Appointment
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 text-sm">
              {/* Date and Time */}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(appointment.dateTime), "EEEE, MMMM d, yyyy")}
                </span>
              </div>

              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>
                  {format(new Date(appointment.dateTime), "h:mm a")} (
                  {appointment.duration} minutes)
                </span>
              </div>

              {/* Doctor */}
              {appointment.doctor && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>
                    Dr. {appointment.doctor.name || appointment.doctor.email}
                  </span>
                </div>
              )}

              {/* Notes */}
              {appointment.notes && (
                <div className="flex items-start gap-2 text-muted-foreground">
                  <FileText className="h-4 w-4 mt-0.5" />
                  <span className="text-sm">{appointment.notes}</span>
                </div>
              )}
            </div>

            {/* Additional info for past appointments */}
            {appointment.status === "completed" && (
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">
                  Appointment completed
                </p>
              </div>
            )}
            {appointment.status === "cancelled" && (
              <div className="pt-2 border-t">
                <p className="text-sm text-destructive">
                  This appointment was cancelled
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
