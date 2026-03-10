"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAppointment } from "@/lib/actions/appointments";
import { Button } from "@/components/ui/button";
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
import { toast } from "sonner";
import { Loader2, Calendar, Clock } from "lucide-react";

interface Doctor {
  id: string;
  name: string | null;
  email: string;
  role: string;
}

interface AppointmentBookingFormProps {
  patientId: string;
  doctors: Doctor[];
}

export function AppointmentBookingForm({
  patientId,
  doctors,
}: AppointmentBookingFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    time: "",
    duration: "30",
    reason: "",
    notes: "",
  });

  // Generate time slots (9 AM to 5 PM, every 30 minutes)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, "0")}:${minute
          .toString()
          .padStart(2, "0")}`;
        slots.push(time);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  // Get maximum date (3 months from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate.toISOString().split("T")[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.doctorId || !formData.date || !formData.time || !formData.reason) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      // Combine date and time into a single DateTime
      const dateTime = new Date(`${formData.date}T${formData.time}:00`);

      const result = await createAppointment({
        patientId,
        doctorId: formData.doctorId,
        dateTime,
        duration: parseInt(formData.duration),
        reason: formData.reason,
        notes: formData.notes || undefined,
      });

      if (result.success) {
        toast.success("Appointment booked successfully!");

        // Reset form
        setFormData({
          doctorId: "",
          date: "",
          time: "",
          duration: "30",
          reason: "",
          notes: "",
        });

        // Refresh the page to show updated appointments
        router.refresh();
      } else {
        toast.error(result.error || "Failed to book appointment");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        {/* Doctor Selection */}
        <div className="space-y-2">
          <Label htmlFor="doctor">
            Healthcare Provider <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.doctorId}
            onValueChange={(value) =>
              setFormData({ ...formData, doctorId: value || "" })
            }
          >
            <SelectTrigger id="doctor">
              <SelectValue placeholder="Select a doctor" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((doctor) => (
                <SelectItem key={doctor.id} value={doctor.id}>
                  Dr. {doctor.name || doctor.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date Selection */}
        <div className="space-y-2">
          <Label htmlFor="date">
            Date <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="date"
              type="date"
              min={getMinDate()}
              max={getMaxDate()}
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              className="pl-9"
              required
            />
          </div>
        </div>

        {/* Time Selection */}
        <div className="space-y-2">
          <Label htmlFor="time">
            Time <span className="text-destructive">*</span>
          </Label>
          <Select
            value={formData.time}
            onValueChange={(value) =>
              setFormData({ ...formData, time: value || "" })
            }
          >
            <SelectTrigger id="time">
              <SelectValue placeholder="Select a time slot" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map((time) => (
                <SelectItem key={time} value={time}>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {time}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Duration Selection */}
        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Select
            value={formData.duration}
            onValueChange={(value) =>
              setFormData({ ...formData, duration: value || "30" })
            }
          >
            <SelectTrigger id="duration">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15 minutes</SelectItem>
              <SelectItem value="30">30 minutes</SelectItem>
              <SelectItem value="45">45 minutes</SelectItem>
              <SelectItem value="60">60 minutes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reason for Visit */}
        <div className="space-y-2">
          <Label htmlFor="reason">
            Reason for Visit <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reason"
            placeholder="e.g., Annual checkup, Follow-up visit, etc."
            value={formData.reason}
            onChange={(e) =>
              setFormData({ ...formData, reason: e.target.value })
            }
            required
          />
        </div>

        {/* Additional Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Any additional information you'd like to share..."
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            rows={4}
          />
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Booking...
          </>
        ) : (
          "Book Appointment"
        )}
      </Button>
    </form>
  );
}
