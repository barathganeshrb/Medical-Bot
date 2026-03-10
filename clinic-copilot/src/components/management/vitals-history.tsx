"use client";

import { format } from "date-fns";
import {
  Activity,
  Thermometer,
  Heart,
  Droplets,
  Weight,
  Ruler,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { getPatientVitals } from "@/lib/actions/vitals";

type VitalRecord = Awaited<ReturnType<typeof getPatientVitals>>[number];

interface VitalsHistoryProps {
  vitals: VitalRecord[];
}

export function VitalsHistory({ vitals }: VitalsHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5" />
          Vitals History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {vitals.map((v) => (
            <div key={v.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">
                    {format(
                      new Date(v.visitDate),
                      "MMM d, yyyy 'at' h:mm a"
                    )}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Recorded by {v.recorder?.name || "Staff"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {v.bloodPressure && (
                  <Badge variant="secondary" className="gap-1">
                    <Heart className="size-3 text-red-500" />
                    BP: {v.bloodPressure}
                  </Badge>
                )}
                {v.heartRate && (
                  <Badge variant="secondary" className="gap-1">
                    <Activity className="size-3 text-orange-500" />
                    HR: {v.heartRate} bpm
                  </Badge>
                )}
                {v.temperature && (
                  <Badge variant="secondary" className="gap-1">
                    <Thermometer className="size-3 text-red-500" />
                    Temp: {Number(v.temperature).toFixed(1)}°F
                  </Badge>
                )}
                {v.spo2 && (
                  <Badge variant="secondary" className="gap-1">
                    <Droplets className="size-3 text-blue-500" />
                    SpO2: {v.spo2}%
                  </Badge>
                )}
                {v.weight && (
                  <Badge variant="secondary" className="gap-1">
                    <Weight className="size-3 text-green-500" />
                    {Number(v.weight).toFixed(1)} kg
                  </Badge>
                )}
                {v.height && (
                  <Badge variant="secondary" className="gap-1">
                    <Ruler className="size-3 text-purple-500" />
                    {Number(v.height).toFixed(1)} cm
                  </Badge>
                )}
              </div>

              {v.symptoms && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium">Symptoms:</span> {v.symptoms}
                </p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
