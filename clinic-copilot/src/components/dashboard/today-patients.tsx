"use client";

import Link from "next/link";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarCheck, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface Visit {
  id: string;
  visitDate: string | Date;
  diagnosis: string;
  symptoms: string;
  patient: {
    id: string;
    name: string;
  };
}

interface VitalsRecord {
  id: string;
  patientId: string;
  patient?: { name: string };
  bloodPressure?: string | null;
  heartRate?: number | null;
  temperature?: unknown;
  spo2?: number | null;
  weight?: unknown;
  height?: unknown;
  symptoms?: string | null;
  recorder?: { name: string | null } | null;
}

interface TodayPatientsProps {
  visits: Visit[];
  vitals?: VitalsRecord[];
}

export function TodayPatients({ visits, vitals = [] }: TodayPatientsProps) {
  const vitalsByPatient = new Map<string, VitalsRecord>();
  for (const v of vitals) {
    if (!vitalsByPatient.has(v.patientId)) {
      vitalsByPatient.set(v.patientId, v);
    }
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
            Today&apos;s Patients
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="mb-3 h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-medium text-muted-foreground">
                No appointments today
              </p>
              <p className="text-xs text-muted-foreground/70">
                Enjoy your free day!
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Vitals</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visits.map((visit) => (
                  <TableRow key={visit.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {format(new Date(visit.visitDate), "hh:mm a")}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/patients/${visit.patient.id}`}
                        className="font-medium hover:underline"
                      >
                        {visit.patient.name}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {visit.diagnosis}
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const matchingVitals = vitalsByPatient.get(visit.patient.id);
                        return matchingVitals ? (
                          <div className="flex items-center gap-1">
                            <Badge variant="secondary" className="text-xs">
                              {matchingVitals.bloodPressure
                                ? `BP: ${matchingVitals.bloodPressure}`
                                : "✅ Recorded"}
                            </Badge>
                          </div>
                        ) : (
                          <Badge variant="outline" className="text-xs text-yellow-600">
                            ⏳ Pending
                          </Badge>
                        );
                      })()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">Completed</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
