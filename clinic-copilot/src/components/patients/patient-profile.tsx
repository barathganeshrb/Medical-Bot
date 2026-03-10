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
  Trash2,
  Activity,
  CalendarClock,
  FileText,
  Plus,
  Stethoscope,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { deletePatient } from "@/lib/actions/patients";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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

type Patient = {
  id: string;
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
};

interface PatientProfileProps {
  patient: Patient;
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

export function PatientProfile({ patient }: PatientProfileProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [editOpen, setEditOpen] = useState(searchParams.get("edit") === "true");
  const [isPending, startTransition] = useTransition();

  const GenderIcon = patient.gender === "Female" ? UserCircle : User;

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deletePatient(patient.id);
        toast.success("Patient deleted successfully");
        router.push("/patients");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to delete patient"
        );
      }
    });
  };

  return (
    <>
      {/* Back navigation */}
      <Button variant="ghost" size="sm" render={<Link href="/patients" />}>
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
                <p className="text-sm text-muted-foreground">
                  {patient.age} years · {patient.gender}
                </p>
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
                  onSuccess={() => setEditOpen(false)}
                />
              </Dialog>

              <AlertDialog>
                <AlertDialogTrigger
                  render={
                    <Button variant="destructive" size="sm" disabled={isPending} />
                  }
                >
                  <Trash2 className="size-4" />
                  Delete
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Patient</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete {patient.name}? This action
                      cannot be undone and will remove all associated visits,
                      follow-ups, and reports.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={handleDelete}
                      disabled={isPending}
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
      <Tabs defaultValue="visits">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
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

          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              render={<Link href={`/visits/new?patientId=${patient.id}`} />}
            >
              <Stethoscope className="size-4" />
              Record Visit
            </Button>
            <Button
              size="sm"
              variant="outline"
              render={<Link href={`/follow-ups/new?patientId=${patient.id}`} />}
            >
              <CalendarClock className="size-4" />
              Schedule Follow-up
            </Button>
            <Button
              size="sm"
              variant="outline"
              render={<Link href={`/reports/new?patientId=${patient.id}`} />}
            >
              <ClipboardList className="size-4" />
              Add Report
            </Button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <TabsContent value="visits" key="visits">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <VisitsTab visits={patient.visits} patientId={patient.id} />
            </motion.div>
          </TabsContent>

          <TabsContent value="follow-ups" key="follow-ups">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <FollowUpsTab followUps={patient.followUps} patientId={patient.id} />
            </motion.div>
          </TabsContent>

          <TabsContent value="reports" key="reports">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ReportsTab reports={patient.reports} patientId={patient.id} />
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

function VisitsTab({ visits, patientId }: { visits: Visit[]; patientId: string }) {
  if (visits.length === 0) {
    return (
      <EmptyTabState
        icon={Activity}
        title="No visits recorded"
        description="Record a visit to start tracking this patient's history."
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
            <div className="flex gap-2">
              {visit.aiSummary && (
                <Button
                  variant="outline"
                  size="xs"
                  render={<Link href={`/visits/${visit.id}`} />}
                >
                  View AI Summary
                </Button>
              )}
              <Button
                variant="ghost"
                size="xs"
                render={<Link href={`/visits/${visit.id}`} />}
              >
                View
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        render={<Link href={`/visits/new?patientId=${patientId}`} />}
      >
        <Plus className="size-4" />
        Record New Visit
      </Button>
    </div>
  );
}

function FollowUpsTab({
  followUps,
  patientId,
}: {
  followUps: FollowUp[];
  patientId: string;
}) {
  if (followUps.length === 0) {
    return (
      <EmptyTabState
        icon={CalendarClock}
        title="No follow-ups scheduled"
        description="Schedule a follow-up to keep track of upcoming appointments."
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
                <p className="text-sm text-muted-foreground">
                  {fu.notes}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        render={<Link href={`/follow-ups/new?patientId=${patientId}`} />}
      >
        <Plus className="size-4" />
        Schedule Follow-up
      </Button>
    </div>
  );
}

function ReportsTab({ reports, patientId }: { reports: Report[]; patientId: string }) {
  if (reports.length === 0) {
    return (
      <EmptyTabState
        icon={FileText}
        title="No reports added"
        description="Add a lab report to track test results."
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
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        render={<Link href={`/reports/new?patientId=${patientId}`} />}
      >
        <Plus className="size-4" />
        Add Report
      </Button>
    </div>
  );
}
