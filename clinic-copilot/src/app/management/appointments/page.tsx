import { Suspense } from "react";
import { Calendar, CheckCircle, Clock, XCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AppointmentList } from "@/components/appointments/appointment-list";
import { getAppointments } from "@/lib/actions/appointments";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getAppointmentData() {
  const [appointments, patients, doctors] = await Promise.all([
    getAppointments({}),
    prisma.patient.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      where: { role: { in: ["doctor", "admin"] } },
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const stats = {
    total: appointments.length,
    scheduled: appointments.filter((a) => a.status === "scheduled").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
  };

  return {
    appointments: appointments.map((apt) => ({
      ...apt,
      dateTime: new Date(apt.dateTime),
      doctor: apt.doctor ? { id: apt.doctor.id, name: apt.doctor.name || apt.doctor.email } : null,
      patient: { id: apt.patient.id, name: apt.patient.name },
    })),
    patients,
    doctors: doctors.map(d => ({ id: d.id, name: d.name || d.email })),
    stats,
  };
}

function StatsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-8 w-16 mb-1" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ListSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-64" />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

async function AppointmentStats() {
  const { stats } = await getAppointmentData();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Total Appointments
          </CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.total}</div>
          <p className="text-xs text-muted-foreground">All time</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
          <Clock className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.scheduled}</div>
          <p className="text-xs text-muted-foreground">
            {stats.total > 0
              ? `${Math.round((stats.scheduled / stats.total) * 100)}% of total`
              : "No appointments"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completed}</div>
          <p className="text-xs text-muted-foreground">
            {stats.total > 0
              ? `${Math.round((stats.completed / stats.total) * 100)}% of total`
              : "No appointments"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
          <XCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.cancelled}</div>
          <p className="text-xs text-muted-foreground">
            {stats.total > 0
              ? `${Math.round((stats.cancelled / stats.total) * 100)}% of total`
              : "No appointments"}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

async function AppointmentListWrapper() {
  const { appointments, patients, doctors } = await getAppointmentData();

  return (
    <AppointmentList
      appointments={appointments}
      patients={patients}
      doctors={doctors}
    />
  );
}

export default function AppointmentsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Appointment Management
          </h2>
          <p className="text-muted-foreground">
            Schedule, manage, and track patient appointments
          </p>
        </div>
      </div>

      <Suspense fallback={<StatsSkeleton />}>
        <AppointmentStats />
      </Suspense>

      <Suspense fallback={<ListSkeleton />}>
        <AppointmentListWrapper />
      </Suspense>
    </div>
  );
}
