"use client";

import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Stethoscope,
  Heart,
  Thermometer,
  Weight,
  Activity,
  CalendarIcon,
  Loader2,
  Sparkles,
  Droplets,
  Ruler,
} from "lucide-react";
import { toast } from "sonner";

import { visitSchema } from "@/lib/validations";
import { createVisit } from "@/lib/actions/visits";
import { getTodayVitals, linkVitalsToVisit } from "@/lib/actions/vitals";
import { usePermissions } from "@/hooks/use-permissions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { VisitSummary } from "@/components/visits/visit-summary";

type VisitFormData = {
  patientId: string;
  symptoms: string;
  diagnosis: string;
  prescription: string;
  notes?: string;
  vitals?: { bp?: string; pulse?: string; temp?: string; weight?: string };
  visitDate?: Date;
};

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
}

interface VisitFormProps {
  patients: Patient[];
  preselectedPatientId?: string;
}

export function VisitForm({ patients, preselectedPatientId }: VisitFormProps) {
  const router = useRouter();
  const { can, isManagement } = usePermissions();
  const [patientOpen, setPatientOpen] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [patientVitals, setPatientVitals] = useState<any>(null);
  const [loadingVitals, setLoadingVitals] = useState(false);
  const [savedVisit, setSavedVisit] = useState<{
    id: string;
    symptoms: string;
    diagnosis: string;
    prescription: string;
    notes?: string;
    vitals?: { bp?: string; pulse?: string; temp?: string; weight?: string };
  } | null>(null);

  // Check if user can create visits
  const canCreateVisit = can("visits:create");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<VisitFormData>({
    resolver: zodResolver(visitSchema) as never,
    defaultValues: {
      patientId: preselectedPatientId ?? "",
      symptoms: "",
      diagnosis: "",
      prescription: "",
      notes: "",
      vitals: { bp: "", pulse: "", temp: "", weight: "" },
      visitDate: new Date(),
    },
  });

  const selectedPatientId = watch("patientId");
  const visitDate = watch("visitDate");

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

  useEffect(() => {
    if (selectedPatientId) {
      setLoadingVitals(true);
      getTodayVitals(selectedPatientId)
        .then((vitals) => {
          setPatientVitals(vitals && vitals.length > 0 ? vitals[0] : null);
          setLoadingVitals(false);
        })
        .catch(() => setLoadingVitals(false));
    } else {
      setPatientVitals(null);
    }
  }, [selectedPatientId]);

  // Show access denied message if user cannot create visits
  if (!canCreateVisit) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center"
      >
        <Stethoscope className="size-12 text-muted-foreground/50" />
        <div>
          <h2 className="text-lg font-semibold">Access Restricted</h2>
          <p className="text-sm text-muted-foreground">
            You do not have permission to create visits. Only doctors can document patient visits.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </motion.div>
    );
  }

  async function onSubmit(data: VisitFormData) {
    setIsSubmitting(true);
    try {
      const visit = await createVisit(data);

      if (patientVitals?.id) {
        try {
          await linkVitalsToVisit(patientVitals.id, visit.id);
        } catch {
          // Non-critical: vitals link failed but visit was saved
        }
      }

      toast.success("Visit documented successfully");
      setSavedVisit({
        id: visit.id,
        symptoms: data.symptoms,
        diagnosis: data.diagnosis,
        prescription: data.prescription,
        notes: data.notes,
        vitals: data.vitals,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save visit"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (savedVisit) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <VisitSummary
          visitId={savedVisit.id}
          symptoms={savedVisit.symptoms}
          diagnosis={savedVisit.diagnosis}
          prescription={savedVisit.prescription}
          notes={savedVisit.notes}
          vitals={savedVisit.vitals}
        />
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push(selectedPatientId ? `/patients/${selectedPatientId}` : "/patients")}>
            Go to Patient Profile
          </Button>
          <Button variant="outline" onClick={() => { setSavedVisit(null); }}>
            Document Another Visit
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Patient Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Stethoscope className="h-5 w-5" />
              Patient Selection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Popover open={patientOpen} onOpenChange={setPatientOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={patientOpen}
                    className="w-full justify-between"
                  />
                }
              >
                {selectedPatient
                  ? `${selectedPatient.name} — ${selectedPatient.age}y, ${selectedPatient.gender}`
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
                              {patient.age}y, {patient.gender} · {patient.phone}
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
              <p className="mt-1.5 text-sm text-destructive">
                {errors.patientId.message}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Vitals Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5" />
              Vitals
              {patientVitals && (
                <Badge variant="secondary" className="ml-2">Recorded by staff</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingVitals ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> Loading vitals...
              </div>
            ) : patientVitals ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {patientVitals.bloodPressure && <Badge variant="secondary"><Heart className="size-3 mr-1 text-red-500" />BP: {patientVitals.bloodPressure}</Badge>}
                  {patientVitals.heartRate && <Badge variant="secondary"><Activity className="size-3 mr-1 text-orange-500" />HR: {patientVitals.heartRate} bpm</Badge>}
                  {patientVitals.temperature && <Badge variant="secondary"><Thermometer className="size-3 mr-1 text-blue-500" />Temp: {Number(patientVitals.temperature).toFixed(1)}°F</Badge>}
                  {patientVitals.spo2 != null && <Badge variant="secondary"><Droplets className="size-3 mr-1 text-blue-500" />SpO2: {patientVitals.spo2}%</Badge>}
                  {patientVitals.weight && <Badge variant="secondary"><Weight className="size-3 mr-1 text-green-500" />{Number(patientVitals.weight).toFixed(1)} kg</Badge>}
                  {patientVitals.height && <Badge variant="secondary"><Ruler className="size-3 mr-1 text-purple-500" />{Number(patientVitals.height).toFixed(1)} cm</Badge>}
                </div>
                {patientVitals.symptoms && (
                  <p className="text-sm text-muted-foreground"><span className="font-medium">Chief Complaints:</span> {patientVitals.symptoms}</p>
                )}
                <p className="text-xs text-muted-foreground">Recorded by {patientVitals.recorder?.name || "Management Staff"}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">No vitals recorded by staff. You can enter vitals manually below.</p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="space-y-2">
                    <Label htmlFor="bp" className="flex items-center gap-1.5">
                      <Heart className="h-3.5 w-3.5 text-red-500" />
                      Blood Pressure
                    </Label>
                    <Input
                      id="bp"
                      placeholder="120/80 mmHg"
                      disabled={isManagement}
                      {...register("vitals.bp")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pulse" className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-orange-500" />
                      Pulse
                    </Label>
                    <Input
                      id="pulse"
                      placeholder="72 bpm"
                      disabled={isManagement}
                      {...register("vitals.pulse")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="temp" className="flex items-center gap-1.5">
                      <Thermometer className="h-3.5 w-3.5 text-blue-500" />
                      Temperature
                    </Label>
                    <Input
                      id="temp"
                      placeholder="98.6 °F"
                      disabled={isManagement}
                      {...register("vitals.temp")}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight" className="flex items-center gap-1.5">
                      <Weight className="h-3.5 w-3.5 text-green-500" />
                      Weight
                    </Label>
                    <Input
                      id="weight"
                      placeholder="70 kg"
                      disabled={isManagement}
                      {...register("vitals.weight")}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Clinical Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5" />
              Clinical Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="symptoms">
                Symptoms <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="symptoms"
                placeholder="Describe presenting symptoms..."
                rows={3}
                disabled={isManagement}
                {...register("symptoms")}
              />
              {errors.symptoms && (
                <p className="text-sm text-destructive">{errors.symptoms.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="diagnosis">
                Diagnosis <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="diagnosis"
                placeholder="Enter diagnosis..."
                rows={2}
                disabled={isManagement}
                {...register("diagnosis")}
              />
              {errors.diagnosis && (
                <p className="text-sm text-destructive">{errors.diagnosis.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="prescription">
                Prescription <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="prescription"
                placeholder="Enter prescription details..."
                rows={3}
                disabled={isManagement}
                {...register("prescription")}
              />
              {errors.prescription && (
                <p className="text-sm text-destructive">{errors.prescription.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes (optional)..."
                rows={2}
                disabled={isManagement}
                {...register("notes")}
              />
            </div>
          </CardContent>
        </Card>

        {/* Visit Date */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarIcon className="h-5 w-5" />
              Visit Date
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={<Button variant="outline" className="w-full justify-start text-left font-normal" />}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {visitDate ? format(visitDate, "PPP") : "Select date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={visitDate}
                  onSelect={(date) => {
                    if (date) {
                      setValue("visitDate", date);
                      setCalendarOpen(false);
                    }
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || isManagement}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Visit
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
