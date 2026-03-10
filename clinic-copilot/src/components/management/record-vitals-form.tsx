"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Heart,
  Thermometer,
  Activity,
  Droplets,
  Weight,
  Ruler,
  Stethoscope,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { visitVitalsSchema, type VisitVitalsInput } from "@/lib/validations";
import { recordVitals } from "@/lib/actions/vitals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RecordVitalsFormProps {
  patientId: string;
  patientName: string;
}

export function RecordVitalsForm({
  patientId,
  patientName,
}: RecordVitalsFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecorded, setIsRecorded] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VisitVitalsInput>({
    resolver: zodResolver(visitVitalsSchema) as never,
    defaultValues: {
      patientId,
      temperature: undefined,
      bloodPressure: "",
      heartRate: undefined,
      spo2: undefined,
      weight: undefined,
      height: undefined,
      symptoms: "",
    },
  });

  async function onSubmit(data: VisitVitalsInput) {
    setIsSubmitting(true);
    try {
      await recordVitals(data);
      toast.success(`Vitals recorded for ${patientName}`);
      setIsRecorded(true);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to record vitals"
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isRecorded) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <CheckCircle className="size-12 text-green-600" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">
                Vitals Recorded Successfully
              </h3>
              <p className="text-sm text-muted-foreground">
                Vitals for {patientName} have been saved.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setIsRecorded(false);
                  reset({ patientId });
                }}
              >
                Record Again
              </Button>
              <Button
                onClick={() =>
                  router.push(`/management/patients/${patientId}`)
                }
              >
                Back to Patient
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="hidden" {...register("patientId")} />

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5" />
              Patient Vitals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label
                  htmlFor="temperature"
                  className="flex items-center gap-1.5"
                >
                  <Thermometer className="h-3.5 w-3.5 text-red-500" />
                  Temperature (°F)
                </Label>
                <Input
                  id="temperature"
                  type="number"
                  step="0.1"
                  placeholder="98.6"
                  {...register("temperature")}
                />
                {errors.temperature && (
                  <p className="text-xs text-destructive">
                    {errors.temperature.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="bloodPressure"
                  className="flex items-center gap-1.5"
                >
                  <Heart className="h-3.5 w-3.5 text-red-500" />
                  Blood Pressure
                </Label>
                <Input
                  id="bloodPressure"
                  placeholder="120/80"
                  {...register("bloodPressure")}
                />
                {errors.bloodPressure && (
                  <p className="text-xs text-destructive">
                    {errors.bloodPressure.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="heartRate"
                  className="flex items-center gap-1.5"
                >
                  <Activity className="h-3.5 w-3.5 text-orange-500" />
                  Heart Rate (bpm)
                </Label>
                <Input
                  id="heartRate"
                  type="number"
                  placeholder="72"
                  {...register("heartRate")}
                />
                {errors.heartRate && (
                  <p className="text-xs text-destructive">
                    {errors.heartRate.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="spo2" className="flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-blue-500" />
                  SpO2 (%)
                </Label>
                <Input
                  id="spo2"
                  type="number"
                  placeholder="98"
                  {...register("spo2")}
                />
                {errors.spo2 && (
                  <p className="text-xs text-destructive">
                    {errors.spo2.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight" className="flex items-center gap-1.5">
                  <Weight className="h-3.5 w-3.5 text-green-500" />
                  Weight (kg)
                </Label>
                <Input
                  id="weight"
                  type="number"
                  step="0.1"
                  placeholder="70"
                  {...register("weight")}
                />
                {errors.weight && (
                  <p className="text-xs text-destructive">
                    {errors.weight.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="height" className="flex items-center gap-1.5">
                  <Ruler className="h-3.5 w-3.5 text-purple-500" />
                  Height (cm)
                </Label>
                <Input
                  id="height"
                  type="number"
                  step="0.1"
                  placeholder="170"
                  {...register("height")}
                />
                {errors.height && (
                  <p className="text-xs text-destructive">
                    {errors.height.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="symptoms" className="flex items-center gap-1.5">
                <Stethoscope className="h-3.5 w-3.5 text-indigo-500" />
                Chief Complaints / Symptoms
              </Label>
              <Textarea
                id="symptoms"
                placeholder="Describe the patient's chief complaints..."
                rows={3}
                {...register("symptoms")}
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Record Vitals
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </motion.div>
  );
}
