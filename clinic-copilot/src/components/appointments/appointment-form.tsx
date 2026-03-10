"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, Clock, Search, User, Stethoscope } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { createAppointment, updateAppointment } from "@/lib/actions/appointments";

const appointmentSchema = z.object({
  patientId: z.string().uuid("Please select a patient"),
  doctorId: z.string().uuid("Please select a doctor").optional().or(z.literal("")),
  dateTime: z.date().refine((d) => d > new Date(), {
    message: "Appointment date must be in the future",
  }),
  duration: z.number().int().min(15).max(480).optional(),
  reason: z.string().min(3, "Reason must be at least 3 characters"),
  notes: z.string().optional(),
});

type AppointmentFormData = z.infer<typeof appointmentSchema>;

interface AppointmentFormProps {
  patients: Array<{ id: string; name: string }>;
  doctors: Array<{ id: string; name: string }>;
  appointment?: {
    id: string;
    patientId: string;
    doctorId: string | null;
    dateTime: Date;
    duration: number;
    reason: string;
    notes: string | null;
  };
  trigger?: React.ReactElement;
  onSuccess?: () => void;
}

export function AppointmentForm({
  patients,
  doctors,
  appointment,
  trigger,
  onSuccess,
}: AppointmentFormProps) {
  const [open, setOpen] = useState(false);
  const [patientOpen, setPatientOpen] = useState(false);
  const [doctorOpen, setDoctorOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: appointment
      ? {
          patientId: appointment.patientId,
          doctorId: appointment.doctorId || "",
          dateTime: new Date(appointment.dateTime),
          duration: appointment.duration,
          reason: appointment.reason,
          notes: appointment.notes || "",
        }
      : {
          duration: 30,
          dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        },
  });

  const selectedPatientId = watch("patientId");
  const selectedDoctorId = watch("doctorId");
  const selectedDate = watch("dateTime");

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);
  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);

  const onSubmit = (data: AppointmentFormData) => {
    startTransition(async () => {
      const formattedData = {
        ...data,
        doctorId: data.doctorId || undefined,
        duration: data.duration || 30,
      };

      const result = appointment
        ? await updateAppointment(appointment.id, formattedData)
        : await createAppointment(formattedData);

      if (result.success) {
        toast.success(
          appointment
            ? "Appointment updated successfully"
            : "Appointment created successfully"
        );
        setOpen(false);
        reset();
        onSuccess?.();
      } else {
        toast.error(result.error || "Failed to save appointment");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger || (
            <Button>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {appointment ? "Edit Appointment" : "New Appointment"}
            </Button>
          )
        }
      />
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {appointment ? "Edit Appointment" : "Create New Appointment"}
          </DialogTitle>
          <DialogDescription>
            {appointment
              ? "Update appointment details below"
              : "Schedule a new appointment for a patient"}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Patient Selection */}
            <div className="space-y-2">
              <Label htmlFor="patient">
                Patient <span className="text-red-500">*</span>
              </Label>
              <Popover open={patientOpen} onOpenChange={setPatientOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id="patient"
                      variant="outline"
                      role="combobox"
                      aria-expanded={patientOpen}
                      className="w-full justify-between"
                    />
                  }
                >
                    {selectedPatient ? (
                      <span className="flex items-center">
                        <User className="mr-2 h-4 w-4" />
                        {selectedPatient.name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Select patient...
                      </span>
                    )}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search patients..." />
                    <CommandList>
                      <CommandEmpty>No patient found.</CommandEmpty>
                      <CommandGroup>
                        {patients.map((patient) => (
                          <CommandItem
                            key={patient.id}
                            value={patient.name}
                            onSelect={() => {
                              setValue("patientId", patient.id);
                              setPatientOpen(false);
                            }}
                          >
                            <User className="mr-2 h-4 w-4" />
                            {patient.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.patientId && (
                <p className="text-sm text-red-500">{errors.patientId.message}</p>
              )}
            </div>

            {/* Doctor Selection */}
            <div className="space-y-2">
              <Label htmlFor="doctor">Doctor (Optional)</Label>
              <Popover open={doctorOpen} onOpenChange={setDoctorOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id="doctor"
                      variant="outline"
                      role="combobox"
                      aria-expanded={doctorOpen}
                      className="w-full justify-between"
                    />
                  }
                >
                    {selectedDoctor ? (
                      <span className="flex items-center">
                        <Stethoscope className="mr-2 h-4 w-4" />
                        {selectedDoctor.name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Select doctor...
                      </span>
                    )}
                    <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search doctors..." />
                    <CommandList>
                      <CommandEmpty>No doctor found.</CommandEmpty>
                      <CommandGroup>
                        {doctors.map((doctor) => (
                          <CommandItem
                            key={doctor.id}
                            value={doctor.name}
                            onSelect={() => {
                              setValue("doctorId", doctor.id);
                              setDoctorOpen(false);
                            }}
                          >
                            <Stethoscope className="mr-2 h-4 w-4" />
                            {doctor.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.doctorId && (
                <p className="text-sm text-red-500">{errors.doctorId.message}</p>
              )}
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>
                  Date & Time <span className="text-red-500">*</span>
                </Label>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !selectedDate && "text-muted-foreground"
                        )}
                      />
                    }
                  >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? (
                        format(selectedDate, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={(date) => date && setValue("dateTime", date)}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.dateTime && (
                  <p className="text-sm text-red-500">{errors.dateTime.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="duration"
                    type="number"
                    min="15"
                    max="480"
                    step="15"
                    placeholder="30"
                    className="pl-9"
                    {...register("duration")}
                  />
                </div>
                {errors.duration && (
                  <p className="text-sm text-red-500">{errors.duration.message}</p>
                )}
              </div>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">
                Reason <span className="text-red-500">*</span>
              </Label>
              <Input
                id="reason"
                placeholder="E.g., Annual checkup, Follow-up visit"
                {...register("reason")}
              />
              {errors.reason && (
                <p className="text-sm text-red-500">{errors.reason.message}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes or special instructions"
                rows={3}
                {...register("notes")}
              />
            </div>
          </form>
        </ScrollArea>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setOpen(false);
              reset();
            }}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={isPending}>
            {isPending
              ? "Saving..."
              : appointment
              ? "Update Appointment"
              : "Create Appointment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
