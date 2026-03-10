"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import {
  ArrowLeft,
  User,
  UserCircle,
  Phone,
  Mail,
  MapPin,
  Pencil,
  HeartPulse,
  Activity,
  CalendarClock,
  FileText,
  Plus,
  Thermometer,
  Heart,
  Weight,
  Ruler,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { PatientForm } from "@/components/patients/patient-form";

type Visit = {
  id: string;
  symptoms: string;
  diagnosis: string;
  prescription: string;
  notes: string | null;
  aiSummary: string | null;
  visitDate: Date;
  vitals: unknown;
};

type FollowUp = {
  id: string;
  reason: string;
  status: string;
  scheduledDate: Date;
  notes: string | null;
};

type Report = {
  id: string;
  testName: string;
  labName: string | null;
  status: string;
  expectedDate: Date;
  receivedDate: Date | null;
  isAbnormal: boolean;
  notes: string | null;
  priority: string;
};

type VitalRecord = {
  id: string;
  visitDate: Date;
  temperature: number | null;
  bloodPressure: string | null;
  heartRate: number | null;
  spo2: number | null;
  weight: number | null;
  height: number | null;
  symptoms: string | null;
  recordedBy: string;
  recorder: { name: string | null };
  createdAt: Date;
};

type Patient = {
  id: string;
  patientUid: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  address: string | null;
  medicalHistory: string | null;
  createdAt: Date;
  updatedAt: Date;
  visits: Visit[];
  followUps: FollowUp[];
  reports: Report[];
  visitVitals: VitalRecord[];
};

interface ManagementPatientProfileProps {
  patient: Patient;
  vitals: VitalRecord[];
}

const statusColors: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  scheduled: "default",
  completed: "secondary",
  overdue: "destructive",
  cancelled: "outline",
  pending: "outline",
  received: "secondary",
  reviewed: "default",
};

export function ManagementPatientProfile({ patient, vitals }: ManagementPatientProfileProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [editOpen, setEditOpen] = useState(searchParams.get("edit") === "true");

  const GenderIcon = patient.gender === "Female" ? UserCircle : User;

  return (
    <>
      {/* Back navigation */}
      <Button variant="ghost" size="sm" render={<Link href="/management/patients" />}>
        <ArrowLeft className="size-4" />
        Back to Patients
      </Button>

      {/* Header section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
                <GenderIcon className="size-7 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl">{patient.name}</CardTitle>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {patient.patientUid}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {patient.age} years · {patient.gender}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogTrigger render={<Button variant="outline" size="sm" />}>
                  <Pencil className="size-4" />
                  Edit
                </DialogTrigger>
                <PatientForm
                  initialData={{
                    id: patient.id,
                    name: patient.name,
                    age: patient.age,
                    gender: patient.gender as "Male" | "Female" | "Other",
                    phone: patient.phone,
                    email: patient.email || "",
                    address: patient.address || "",
                    medicalHistory: patient.medicalHistory || "",
                  }}
                  onSuccess={() => {
                    setEditOpen(false);
                    router.refresh();
                  }}
                />
              </Dialog>

              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/management/patients/${patient.id}/vitals`} />}
              >
                <HeartPulse className="size-4" />
                Record Vitals
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="size-4 text-muted-foreground" />
              <span>{patient.phone}</span>
            </div>
            {patient.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="size-4 text-muted-foreground" />
                <span>{patient.email}</span>
              </div>
            )}
            {patient.address && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="size-4 text-muted-foreground" />
                <span>{patient.address}</span>
              </div>
            )}
          </div>
          {patient.medicalHistory && (
            <>
              <Separator className="my-4" />
              <div>
                <p className="mb-1 text-sm font-medium">Medical History</p>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {patient.medicalHistory}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Tabs section */}
      <Tabs defaultValue="vitals">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="vitals">
              <HeartPulse className="size-4" />
              Vitals ({vitals.length})
            </TabsTrigger>
            <TabsTrigger value="visits">
              <Activity className="size-4" />
              Visits ({patient.visits.length})
            </TabsTrigger>
            <TabsTrigger value="follow-ups">
              <CalendarClock className="size-4" />
              Follow-ups ({patient.followUps.length})
            </TabsTrigger>
            <TabsTrigger value="reports">
              <FileText className="size-4" />
              Reports ({patient.reports.length})
            </TabsTrigger>
          </TabsList>

          <Button
            size="sm"
            variant="outline"
            render={<Link href={`/management/patients/${patient.id}/vitals`} />}
          >
            <HeartPulse className="size-4" />
            Record Vitals
          </Button>
        </div>

        <AnimatePresence mode="wait">
          <TabsContent value="vitals" key="vitals">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <VitalsTab vitals={vitals} patientId={patient.id} />
            </motion.div>
          </TabsContent>

          <TabsContent value="visits" key="visits">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <VisitsTab visits={patient.visits} />
            </motion.div>
          </TabsContent>

          <TabsContent value="follow-ups" key="follow-ups">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <FollowUpsTab followUps={patient.followUps} />
            </motion.div>
          </TabsContent>

          <TabsContent value="reports" key="reports">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ReportsTab reports={patient.reports} />
            </motion.div>
          </TabsContent>
        </AnimatePresence>
      </Tabs>
    </>
  );
}

function EmptyTabState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-12 text-center">
      <Icon className="size-10 text-muted-foreground/50" />
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function VitalsTab({ vitals, patientId }: { vitals: VitalRecord[]; patientId: string }) {
  if (vitals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-12 text-center">
        <HeartPulse className="size-10 text-muted-foreground/50" />
        <div>
          <p className="font-medium">No vitals recorded</p>
          <p className="text-sm text-muted-foreground">Record vitals to start tracking this patient&apos;s health metrics.</p>
        </div>
        <Button
          size="sm"
          variant="outline"
          render={<Link href={`/management/patients/${patientId}/vitals`} />}
        >
          <Plus className="size-4" />
          Record Vitals
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {vitals.map((v) => (
        <Card key={v.id} size="sm">
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                {format(new Date(v.visitDate), "MMM d, yyyy · h:mm a")}
              </p>
              <span className="text-xs text-muted-foreground">
                by {v.recorder?.name || "Unknown"}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              {v.bloodPressure && (
                <div className="flex items-center gap-1.5">
                  <Heart className="size-3.5 text-red-500" />
                  <span className="text-muted-foreground">BP:</span>
                  <span className="font-medium">{v.bloodPressure}</span>
                </div>
              )}
              {v.heartRate != null && (
                <div className="flex items-center gap-1.5">
                  <Activity className="size-3.5 text-pink-500" />
                  <span className="text-muted-foreground">HR:</span>
                  <span className="font-medium">{v.heartRate} bpm</span>
                </div>
              )}
              {v.temperature != null && (
                <div className="flex items-center gap-1.5">
                  <Thermometer className="size-3.5 text-orange-500" />
                  <span className="text-muted-foreground">Temp:</span>
                  <span className="font-medium">{v.temperature}°F</span>
                </div>
              )}
              {v.spo2 != null && (
                <div className="flex items-center gap-1.5">
                  <HeartPulse className="size-3.5 text-blue-500" />
                  <span className="text-muted-foreground">SpO2:</span>
                  <span className="font-medium">{v.spo2}%</span>
                </div>
              )}
              {v.weight != null && (
                <div className="flex items-center gap-1.5">
                  <Weight className="size-3.5 text-green-500" />
                  <span className="text-muted-foreground">Wt:</span>
                  <span className="font-medium">{v.weight} kg</span>
                </div>
              )}
              {v.height != null && (
                <div className="flex items-center gap-1.5">
                  <Ruler className="size-3.5 text-purple-500" />
                  <span className="text-muted-foreground">Ht:</span>
                  <span className="font-medium">{v.height} cm</span>
                </div>
              )}
            </div>
            {v.symptoms && (
              <p className="text-sm text-muted-foreground">
                Symptoms: {v.symptoms}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function VisitsTab({ visits }: { visits: Visit[] }) {
  if (visits.length === 0) {
    return (
      <EmptyTabState
        icon={Activity}
        title="No visits recorded"
        description="This patient has no recorded visits yet."
      />
    );
  }

  return (
    <div className="grid gap-3">
      {visits.map((visit) => (
        <Card key={visit.id} size="sm">
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{visit.diagnosis}</p>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(visit.visitDate), "MMM d, yyyy")}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Symptoms: {visit.symptoms}
              </p>
              {visit.notes && (
                <p className="text-sm text-muted-foreground">
                  Notes: {visit.notes}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FollowUpsTab({ followUps }: { followUps: FollowUp[] }) {
  if (followUps.length === 0) {
    return (
      <EmptyTabState
        icon={CalendarClock}
        title="No follow-ups scheduled"
        description="This patient has no scheduled follow-ups."
      />
    );
  }

  return (
    <div className="grid gap-3">
      {followUps.map((fu) => (
        <Card key={fu.id} size="sm">
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{fu.reason}</p>
                <Badge variant={statusColors[fu.status] || "outline"}>
                  {fu.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Scheduled: {format(new Date(fu.scheduledDate), "MMM d, yyyy")}
              </p>
              {fu.notes && (
                <p className="text-sm text-muted-foreground">{fu.notes}</p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ReportsTab({ reports }: { reports: Report[] }) {
  if (reports.length === 0) {
    return (
      <EmptyTabState
        icon={FileText}
        title="No reports added"
        description="This patient has no lab reports yet."
      />
    );
  }

  return (
    <div className="grid gap-3">
      {reports.map((report) => (
        <Card key={report.id} size="sm">
          <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{report.testName}</p>
                <Badge variant={statusColors[report.status] || "outline"}>
                  {report.status}
                </Badge>
                {report.isAbnormal && (
                  <Badge variant="destructive">Abnormal</Badge>
                )}
                {report.priority !== "normal" && (
                  <Badge
                    variant={
                      report.priority === "urgent" || report.priority === "high"
                        ? "destructive"
                        : "outline"
                    }
                  >
                    {report.priority}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Expected: {format(new Date(report.expectedDate), "MMM d, yyyy")}
                {report.receivedDate &&
                  ` · Received: ${format(new Date(report.receivedDate), "MMM d, yyyy")}`}
              </p>
              {report.labName && (
                <p className="text-sm text-muted-foreground">
                  Lab: {report.labName}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
