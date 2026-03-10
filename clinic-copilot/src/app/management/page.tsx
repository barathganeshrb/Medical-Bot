import { Metadata } from "next";
import { getTodaysAppointments } from "@/lib/actions/appointments";
import { getUpcomingFollowUps, getOverdueFollowUps } from "@/lib/actions/follow-ups";
import { getPatients } from "@/lib/actions/patients";
import { getPendingReports } from "@/lib/actions/reports";
import { getTodayVisits } from "@/lib/actions/visits";
import { getTodayAllVitals } from "@/lib/actions/vitals";
import { RealtimeRefresh } from "@/components/dashboard/realtime-refresh";
import { HeartPulse } from "lucide-react";

export const metadata: Metadata = {
  title: "Management Dashboard | Clinic Copilot",
  description: "Operations management dashboard for clinic staff",
};

export const dynamic = "force-dynamic";

export default async function ManagementDashboardPage() {
  const [
    todaysAppointments,
    upcomingFollowUps,
    overdueFollowUps,
    patients,
    pendingReports,
    todayVisits,
    todayVitals,
  ] = await Promise.all([
    getTodaysAppointments(),
    getUpcomingFollowUps(),
    getOverdueFollowUps(),
    getPatients(),
    getPendingReports(),
    getTodayVisits(),
    getTodayAllVitals(),
  ]);

  const totalFollowUps = upcomingFollowUps.length + overdueFollowUps.length;

  return (
    <div className="space-y-6">
      <RealtimeRefresh />
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Management Dashboard</h1>
        <p className="text-muted-foreground">
          Operations-focused dashboard for clinic management and staff
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Today&apos;s Appointments
            </h3>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-bold">{todaysAppointments.length}</p>
            <p className="text-xs text-muted-foreground">
              {todayVisits.length} visit{todayVisits.length !== 1 ? "s" : ""} recorded · {todayVitals.length} vitals recorded
            </p>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Pending Follow-ups
            </h3>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-bold">{totalFollowUps}</p>
            <p className="text-xs text-muted-foreground">
              {overdueFollowUps.length > 0
                ? `${overdueFollowUps.length} overdue`
                : "None overdue"}
            </p>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Active Patients
            </h3>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-bold">{patients.length}</p>
            <p className="text-xs text-muted-foreground">Total registered</p>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-muted-foreground">
              Pending Reports
            </h3>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-bold">{pendingReports.length}</p>
            <p className="text-xs text-muted-foreground">Awaiting completion</p>
          </div>
        </div>
      </div>

      {/* Today's Appointments List */}
      {todaysAppointments.length > 0 && (
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">Today&apos;s Appointments</h2>
          <div className="space-y-3">
            {todaysAppointments.slice(0, 8).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between rounded-lg border p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {apt.patient?.name?.charAt(0) || "?"}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{apt.patient?.name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{apt.reason || "General visit"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {todayVitals.some((v: { patientId: string }) => v.patientId === apt.patientId) ? (
                    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      ✅ Vitals
                    </span>
                  ) : (
                    <a
                      href="/management/patients"
                      className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700 hover:bg-yellow-200 transition-colors"
                    >
                      ⏳ No Vitals
                    </a>
                  )}
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {new Date(apt.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">{apt.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Overdue Follow-ups Alert */}
      {overdueFollowUps.length > 0 && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/5 p-6">
          <h2 className="text-xl font-semibold mb-4 text-destructive">Overdue Follow-ups</h2>
          <div className="space-y-2">
            {overdueFollowUps.slice(0, 5).map((fu) => (
              <div key={fu.id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{fu.patient?.name || "Unknown"}</span>
                  <span className="text-muted-foreground ml-2">{fu.reason || "Follow-up"}</span>
                </div>
                <span className="text-destructive text-xs">
                  Due {new Date(fu.scheduledDate).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-lg border bg-card p-6">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="/management/patients"
            className="flex items-center gap-3 rounded-lg border p-4 hover:bg-accent transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <HeartPulse className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Record Vitals</p>
              <p className="text-xs text-muted-foreground">Patient check-in</p>
            </div>
          </a>

          <a
            href="/management/appointments"
            className="flex items-center gap-3 rounded-lg border p-4 hover:bg-accent transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <svg
                className="h-5 w-5 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium">View Appointments</p>
              <p className="text-xs text-muted-foreground">Manage schedules</p>
            </div>
          </a>

          <a
            href="/management/follow-ups"
            className="flex items-center gap-3 rounded-lg border p-4 hover:bg-accent transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <svg
                className="h-5 w-5 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium">Check Follow-ups</p>
              <p className="text-xs text-muted-foreground">Pending items</p>
            </div>
          </a>

          <a
            href="/management/reports"
            className="flex items-center gap-3 rounded-lg border p-4 hover:bg-accent transition-colors"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <svg
                className="h-5 w-5 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium">Generate Reports</p>
              <p className="text-xs text-muted-foreground">Create new report</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
