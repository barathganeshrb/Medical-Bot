"use client";

import { useState, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, addDays } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarIcon,
  Loader2,
  Sparkles,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { followUpSchema } from "@/lib/validations";
import { createFollowUp } from "@/lib/actions/follow-ups";

type FollowUpFormData = {
  patientId: string;
  visitId?: string;
  scheduledDate: Date;
  reason: string;
  status: "scheduled" | "completed" | "overdue" | "cancelled";
  notes?: string;
};

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Patient {
  id: string;
  name: string;
  age: number;
  phone: string;
  medicalHistory?: string | null;
}

interface Visit {
  id: string;
  diagnosis: string;
  symptoms: string;
  visitDate: string | Date;
}

interface AiSuggestion {
  suggestedDays: number;
  urgency: "routine" | "soon" | "urgent";
  reasoning: string;
  reminderNote: string;
}

interface FollowUpFormProps {
  patients: Patient[];
  visits?: Visit[];
  preselectedPatientId?: string;
  preselectedVisitId?: string;
  trigger?: React.ReactNode;
  onSuccess?: () => void;
}

const urgencyConfig = {
  routine: { color: "bg-green-100 text-green-800", icon: Clock },
  soon: { color: "bg-yellow-100 text-yellow-800", icon: AlertTriangle },
  urgent: { color: "bg-red-100 text-red-800", icon: AlertTriangle },
};

export function FollowUpForm({
  patients,
  visits = [],
  preselectedPatientId,
  preselectedVisitId,
  trigger,
  onSuccess,
}: FollowUpFormProps) {
  const [open, setOpen] = useState(false);
  const [patientOpen, setPatientOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FollowUpFormData>({
    resolver: zodResolver(followUpSchema) as never,
    defaultValues: {
      patientId: preselectedPatientId ?? "",
      visitId: preselectedVisitId ?? undefined,
      scheduledDate: addDays(new Date(), 7),
      reason: "",
      status: "scheduled",
      notes: "",
    },
  });

  const selectedPatientId = watch("patientId");
  const scheduledDate = watch("scheduledDate");

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId),
    [patients, selectedPatientId]
  );

  const filteredPatients = useMemo(
    () =>
      patients.filter((p) =>
        p.name.toLowerCase().includes(patientSearch.toLowerCase())
      ),
    [patients, patientSearch]
  );

  const patientVisits = useMemo(
    () => visits.filter((v) => {
      // Show visits for the selected patient or all if no patient selected
      return selectedPatientId ? true : true;
    }),
    [visits, selectedPatientId]
  );

  const getAiSuggestion = useCallback(async () => {
    const selectedVisit = visits.find((v) => v.id === watch("visitId"));
    if (!selectedPatient && !selectedVisit) {
      toast.error("Select a patient or visit first");
      return;
    }

    setIsLoadingAi(true);
    try {
      const res = await fetch("/api/ai/suggest-followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          diagnosis: selectedVisit?.diagnosis ?? "",
          symptoms: selectedVisit?.symptoms ?? "",
          patientAge: selectedPatient?.age,
          medicalHistory: selectedPatient?.medicalHistory ?? "",
        }),
      });
      const suggestion: AiSuggestion = await res.json();
      setAiSuggestion(suggestion);
    } catch {
      toast.error("Failed to get AI suggestion");
    } finally {
      setIsLoadingAi(false);
    }
  }, [selectedPatient, visits, watch]);

  const acceptSuggestion = useCallback(() => {
    if (!aiSuggestion) return;
    const suggestedDate = addDays(new Date(), aiSuggestion.suggestedDays);
    setValue("scheduledDate", suggestedDate);
    if (aiSuggestion.reminderNote) {
      setValue("notes", aiSuggestion.reminderNote);
    }
    toast.success("AI suggestion applied");
  }, [aiSuggestion, setValue]);

  async function onSubmit(data: FollowUpFormData) {
    setIsSubmitting(true);
    try {
      await createFollowUp(data);
      toast.success("Follow-up scheduled");
      reset();
      setAiSuggestion(null);
      setOpen(false);
      onSuccess?.();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to schedule follow-up"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const formContent = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Patient Selection */}
      <div className="space-y-2">
        <Label>
          Patient <span className="text-destructive">*</span>
        </Label>
        <Popover open={patientOpen} onOpenChange={setPatientOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                role="combobox"
                className="w-full justify-between"
                disabled={!!preselectedPatientId}
              />
            }
          >
            {selectedPatient
              ? `${selectedPatient.name} — ${selectedPatient.age}y`
              : "Select a patient..."}
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <Command shouldFilter={false}>
              <CommandInput
                placeholder="Search patients..."
                value={patientSearch}
                onValueChange={setPatientSearch}
              />
              <CommandList>
                <CommandEmpty>No patients found.</CommandEmpty>
                <CommandGroup>
                  {filteredPatients.map((patient) => (
                    <CommandItem
                      key={patient.id}
                      value={patient.id}
                      onSelect={() => {
                        setValue("patientId", patient.id, { shouldValidate: true });
                        setPatientOpen(false);
                        setPatientSearch("");
                      }}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium">{patient.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {patient.age}y · {patient.phone}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {errors.patientId && (
          <p className="text-sm text-destructive">{errors.patientId.message}</p>
        )}
      </div>

      {/* Visit Selection */}
      {patientVisits.length > 0 && (
        <div className="space-y-2">
          <Label>Linked Visit (optional)</Label>
          <Select
            onValueChange={(val) => setValue("visitId", val || undefined)}
            defaultValue={preselectedVisitId}
          >
            <SelectTrigger>
              <SelectValue placeholder="Link to a visit..." />
            </SelectTrigger>
            <SelectContent>
              {patientVisits.map((visit) => (
                <SelectItem key={visit.id} value={visit.id}>
                  {visit.diagnosis} —{" "}
                  {format(
                    typeof visit.visitDate === "string"
                      ? new Date(visit.visitDate)
                      : visit.visitDate,
                    "PP"
                  )}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Scheduled Date */}
      <div className="space-y-2">
        <Label>
          Scheduled Date <span className="text-destructive">*</span>
        </Label>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger
            render={<Button variant="outline" className="w-full justify-start text-left font-normal" />}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {scheduledDate ? format(scheduledDate, "PPP") : "Pick a date"}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={scheduledDate}
              onSelect={(date) => {
                if (date) {
                  setValue("scheduledDate", date, { shouldValidate: true });
                  setCalendarOpen(false);
                }
              }}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        {errors.scheduledDate && (
          <p className="text-sm text-destructive">{errors.scheduledDate.message}</p>
        )}
      </div>

      {/* Reason */}
      <div className="space-y-2">
        <Label htmlFor="reason">
          Reason <span className="text-destructive">*</span>
        </Label>
        <Input
          id="reason"
          placeholder="e.g., Blood pressure check, Post-surgery review"
          {...register("reason")}
        />
        {errors.reason && (
          <p className="text-sm text-destructive">{errors.reason.message}</p>
        )}
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <Label htmlFor="followup-notes">Notes</Label>
        <Textarea
          id="followup-notes"
          placeholder="Additional notes (optional)..."
          rows={2}
          {...register("notes")}
        />
      </div>

      <Separator />

      {/* AI Suggestion */}
      <div className="space-y-3">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isLoadingAi}
          onClick={getAiSuggestion}
        >
          {isLoadingAi ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Get AI Suggestion
        </Button>

        <AnimatePresence>
          {aiSuggestion && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden rounded-lg border bg-muted/50 p-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">AI Recommendation</span>
                  <Badge
                    className={
                      urgencyConfig[aiSuggestion.urgency]?.color ?? ""
                    }
                  >
                    {aiSuggestion.urgency}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                  Suggested: {format(addDays(new Date(), aiSuggestion.suggestedDays), "PPP")}
                  <span className="text-muted-foreground">
                    ({aiSuggestion.suggestedDays} days)
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {aiSuggestion.reasoning}
                </p>
                {aiSuggestion.reminderNote && (
                  <p className="text-xs italic text-muted-foreground">
                    Note: {aiSuggestion.reminderNote}
                  </p>
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={acceptSuggestion}
                >
                  <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                  Accept Suggestion
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Schedule Follow-Up
        </Button>
      </div>
    </form>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger render={trigger as React.ReactElement}>
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          Schedule Follow-Up
        </DialogTrigger>
      )}
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule Follow-Up</DialogTitle>
        </DialogHeader>
        {formContent}
      </DialogContent>
    </Dialog>
  );
}
