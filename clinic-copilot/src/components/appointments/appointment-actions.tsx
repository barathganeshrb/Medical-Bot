"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  updateAppointment,
  cancelAppointment,
  completeAppointment,
} from "@/lib/actions/appointments";
import { toast } from "sonner";
import {
  MoreVerticalIcon,
  EditIcon,
  CheckCircle2Icon,
  XCircleIcon,
  Loader2Icon,
} from "lucide-react";

interface AppointmentActionsProps {
  appointment: {
    id: string;
    dateTime: Date | string;
    duration: number;
    reason: string;
    status: string;
    notes?: string | null;
    doctorId?: string | null;
    patient: { name: string };
    doctor?: { name: string | null } | null;
  };
  patients: Array<{ id: string; name: string; phone: string | null }>;
  doctors: Array<{ id: string; name: string | null }>;
}

export function AppointmentActions({
  appointment,
  patients,
  doctors,
}: AppointmentActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  // Reschedule form state
  const [rescheduleData, setRescheduleData] = useState({
    dateTime: new Date(appointment.dateTime).toISOString().slice(0, 16),
    duration: appointment.duration.toString(),
    reason: appointment.reason,
    doctorId: appointment.doctorId || "",
  });

  // Complete form state
  const [completeNotes, setCompleteNotes] = useState(appointment.notes || "");

  const handleReschedule = async () => {
    setLoading(true);
    try {
      const result = await updateAppointment(appointment.id, {
        dateTime: new Date(rescheduleData.dateTime),
        duration: parseInt(rescheduleData.duration),
        reason: rescheduleData.reason,
        doctorId: rescheduleData.doctorId || undefined,
      });

      if (result.success) {
        toast.success("Appointment rescheduled successfully");
        setRescheduleOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to reschedule appointment");
      }
    } catch (error) {
      toast.error("Failed to reschedule appointment");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const result = await completeAppointment(appointment.id, completeNotes);

      if (result.success) {
        toast.success("Appointment marked as completed");
        setCompleteOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to complete appointment");
      }
    } catch (error) {
      toast.error("Failed to complete appointment");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      const result = await cancelAppointment(appointment.id);

      if (result.success) {
        toast.success("Appointment cancelled successfully");
        setCancelOpen(false);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to cancel appointment");
      }
    } catch (error) {
      toast.error("Failed to cancel appointment");
    } finally {
      setLoading(false);
    }
  };

  const canModify = appointment.status === "scheduled";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
            <MoreVerticalIcon className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canModify && (
            <>
              <DropdownMenuItem onClick={() => setRescheduleOpen(true)}>
                <EditIcon className="mr-2 h-4 w-4" />
                Reschedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setCompleteOpen(true)}>
                <CheckCircle2Icon className="mr-2 h-4 w-4" />
                Mark as Completed
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setCancelOpen(true)}
                className="text-red-600"
              >
                <XCircleIcon className="mr-2 h-4 w-4" />
                Cancel Appointment
              </DropdownMenuItem>
            </>
          )}
          {!canModify && (
            <DropdownMenuItem disabled>
              No actions available for {appointment.status} appointments
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
            <DialogDescription>
              Update the appointment details for {appointment.patient.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Date & Time */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="reschedule-dateTime">Date & Time *</Label>
                <Input
                  type="datetime-local"
                  id="reschedule-dateTime"
                  value={rescheduleData.dateTime}
                  onChange={(e) =>
                    setRescheduleData({
                      ...rescheduleData,
                      dateTime: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reschedule-duration">Duration (minutes) *</Label>
                <Select
                  value={rescheduleData.duration}
                  onValueChange={(value) =>
                    setRescheduleData({ ...rescheduleData, duration: value || "30" })
                  }
                >
                  <SelectTrigger id="reschedule-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="45">45 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Doctor Selection */}
            <div className="space-y-2">
              <Label htmlFor="reschedule-doctor">Doctor</Label>
              <Select
                value={rescheduleData.doctorId}
                onValueChange={(value) =>
                  setRescheduleData({ ...rescheduleData, doctorId: value || "" })
                }
              >
                <SelectTrigger id="reschedule-doctor">
                  <SelectValue placeholder="Select doctor (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No specific doctor</SelectItem>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      {doctor.name || "Unknown"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reschedule-reason">Reason for Visit *</Label>
              <Input
                id="reschedule-reason"
                value={rescheduleData.reason}
                onChange={(e) =>
                  setRescheduleData({ ...rescheduleData, reason: e.target.value })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRescheduleOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button onClick={handleReschedule} disabled={loading}>
              {loading && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Complete Appointment</DialogTitle>
            <DialogDescription>
              Mark this appointment as completed and add clinical notes
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md bg-muted p-3">
              <p className="text-sm">
                <strong>Patient:</strong> {appointment.patient.name}
              </p>
              <p className="text-sm">
                <strong>Reason:</strong> {appointment.reason}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="complete-notes">Clinical Notes</Label>
              <Textarea
                id="complete-notes"
                placeholder="Add clinical notes, observations, or treatment details..."
                value={completeNotes}
                onChange={(e) => setCompleteNotes(e.target.value)}
                rows={6}
              />
              <p className="text-xs text-muted-foreground">
                These notes will be saved with the appointment record
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCompleteOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button onClick={handleComplete} disabled={loading}>
              {loading && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              Mark as Completed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this appointment?
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md bg-muted p-3">
            <p className="text-sm">
              <strong>Patient:</strong> {appointment.patient.name}
            </p>
            <p className="text-sm">
              <strong>Date:</strong>{" "}
              {new Date(appointment.dateTime).toLocaleString()}
            </p>
            <p className="text-sm">
              <strong>Reason:</strong> {appointment.reason}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            This action cannot be undone. The appointment status will be changed to
            cancelled.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCancelOpen(false)}
              disabled={loading}
            >
              Keep Appointment
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={loading}
            >
              {loading && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              Cancel Appointment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
