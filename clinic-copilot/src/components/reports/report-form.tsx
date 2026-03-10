"use client";

import { useState, useTransition, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Search } from "lucide-react";
import { format } from "date-fns";
import { reportSchema, type ReportFormData } from "@/lib/validations";
import { createReport } from "@/lib/actions/reports";
import { searchPatients } from "@/lib/actions/patients";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

type PatientOption = { id: string; name: string; phone: string };

interface ReportFormProps {
  preselectedPatientId?: string;
  preselectedPatientName?: string;
  onSuccess?: () => void;
}

export function ReportForm({ preselectedPatientId, preselectedPatientName, onSuccess }: ReportFormProps) {
  const [isPending, startTransition] = useTransition();
  const [patientQuery, setPatientQuery] = useState("");
  const [patients, setPatients] = useState<PatientOption[]>([]);
  const [showPatients, setShowPatients] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema) as never,
    defaultValues: {
      patientId: preselectedPatientId ?? undefined,
      testName: "",
      labName: "",
      notes: "",
      status: "pending",
      isAbnormal: false,
      priority: "normal",
    },
  });

  const selectedPatientId = watch("patientId");
  const expectedDate = watch("expectedDate");
  const priorityValue = watch("priority");

  // Debounced patient search
  useEffect(() => {
    if (patientQuery.length < 2) {
      setPatients([]);
      return;
    }
    const timeout = setTimeout(async () => {
      try {
        const results = await searchPatients(patientQuery);
        setPatients(
          results.map((p: { id: string; name: string; phone: string }) => ({
            id: p.id,
            name: p.name,
            phone: p.phone,
          }))
        );
        setShowPatients(true);
      } catch {
        setPatients([]);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [patientQuery]);

  const selectedPatientName = patients.find(
    (p) => p.id === selectedPatientId
  )?.name ?? (selectedPatientId === preselectedPatientId ? preselectedPatientName : undefined);

  const onSubmit = (data: ReportFormData) => {
    startTransition(async () => {
      try {
        await createReport(data);
        toast.success("Report created successfully");
        reset();
        onSuccess?.();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to create report"
        );
      }
    });
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Add Lab Report</DialogTitle>
        <DialogDescription>
          Track a new lab test or report for a patient.
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[60vh]">
        <form
          id="report-form"
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-4 px-1"
        >
          {/* Patient Search */}
          <div className="grid gap-2">
            <Label htmlFor="patient-search">Patient *</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="patient-search"
                placeholder="Search patients by name or phone..."
                value={
                  selectedPatientName && !patientQuery
                    ? selectedPatientName
                    : patientQuery
                }
                onChange={(e) => {
                  setPatientQuery(e.target.value);
                  if (!e.target.value) {
                    setValue("patientId", "" as never, {
                      shouldValidate: true,
                    });
                  }
                }}
                onFocus={() => patients.length > 0 && setShowPatients(true)}
                onBlur={() => setTimeout(() => setShowPatients(false), 200)}
                className="pl-9"
                aria-invalid={!!errors.patientId}
              />
              {showPatients && patients.length > 0 && (
                <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover shadow-md">
                  {patients.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                      onMouseDown={() => {
                        setValue("patientId", p.id, { shouldValidate: true });
                        setPatientQuery("");
                        setShowPatients(false);
                      }}
                    >
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground">{p.phone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {errors.patientId && (
              <p className="text-xs text-destructive">
                {errors.patientId.message}
              </p>
            )}
          </div>

          {/* Test Name */}
          <div className="grid gap-2">
            <Label htmlFor="testName">Test Name *</Label>
            <Input
              id="testName"
              placeholder="e.g. CBC, Lipid Panel, HbA1c"
              aria-invalid={!!errors.testName}
              {...register("testName")}
            />
            {errors.testName && (
              <p className="text-xs text-destructive">
                {errors.testName.message}
              </p>
            )}
          </div>

          {/* Lab Name */}
          <div className="grid gap-2">
            <Label htmlFor="labName">Lab Name</Label>
            <Input
              id="labName"
              placeholder="Lab or diagnostic center"
              {...register("labName")}
            />
          </div>

          {/* Expected Date */}
          <div className="grid gap-2">
            <Label>Expected Date *</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !expectedDate && "text-muted-foreground"
                    )}
                  />
                }
              >
                {expectedDate
                  ? format(expectedDate, "PPP")
                  : "Pick a date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={expectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setValue("expectedDate", date, {
                        shouldValidate: true,
                      });
                    }
                    setCalendarOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
            {errors.expectedDate && (
              <p className="text-xs text-destructive">
                {errors.expectedDate.message}
              </p>
            )}
          </div>

          {/* Priority */}
          <div className="grid gap-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={priorityValue}
              onValueChange={(val) =>
                setValue("priority", val as ReportFormData["priority"], {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger id="priority" className="w-full">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes..."
              {...register("notes")}
            />
          </div>
        </form>
      </ScrollArea>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" form="report-form" disabled={isPending}>
          {isPending && <Loader2 className="size-4 animate-spin" />}
          Add Report
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
