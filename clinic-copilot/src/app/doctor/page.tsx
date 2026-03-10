import { getTodayVisits, getRecentVisits, getVisitsThisWeek } from "@/lib/actions/visits";
import {
  getUpcomingFollowUps,
  getOverdueFollowUps,
} from "@/lib/actions/follow-ups";
import { getPendingReports, getOverdueReports } from "@/lib/actions/reports";
import { getPatients } from "@/lib/actions/patients";
import { getTodaysAppointments } from "@/lib/actions/appointments";
import { getTodayAllVitals } from "@/lib/actions/vitals";

import { MorningBriefing } from "@/components/dashboard/morning-briefing";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TodayPatients } from "@/components/dashboard/today-patients";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { UpcomingFollowUps } from "@/components/dashboard/upcoming-followups";
import { PendingReportsWidget } from "@/components/dashboard/pending-reports-widget";
import { RealtimeRefresh } from "@/components/dashboard/realtime-refresh";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, ClockIcon, UserIcon } from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function DoctorDashboard() {
  const [
    todayVisits,
    recentVisits,
    visitsThisWeek,
    upcomingFollowUps,
    overdueFollowUps,
    pendingReports,
    overdueReports,
    patients,
    todaysAppointments,
    todayVitals,
  ] = await Promise.all([
    getTodayVisits(),
    getRecentVisits(10),
    getVisitsThisWeek(),
    getUpcomingFollowUps(),
    getOverdueFollowUps(),
    getPendingReports(),
    getOverdueReports(),
    getPatients(),
    getTodaysAppointments(),
    getTodayAllVitals(),
  ]);

  return (
    <div className="scroll-smooth">
      <RealtimeRefresh />
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <MorningBriefing
          todayVisitsCount={todayVisits.length}
          overdueFollowUpsCount={overdueFollowUps.length}
          pendingReportsCount={pendingReports.length}
        />

        <StatsCards
          totalPatients={patients.length}
          visitsThisWeek={visitsThisWeek.length}
          pendingFollowUps={upcomingFollowUps.length}
          overdueReports={overdueReports.length}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TodayPatients visits={todayVisits} vitals={todayVitals} />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed recentVisits={recentVisits} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Today&apos;s Appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todaysAppointments.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    No appointments scheduled for today.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {todaysAppointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-accent"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex flex-col items-center gap-1 rounded-md bg-primary/10 px-3 py-2">
                            <ClockIcon className="h-4 w-4 text-primary" />
                            <span className="text-xs font-medium">
                              {format(new Date(appointment.dateTime), "HH:mm")}
                            </span>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <UserIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">
                                {appointment.patient.name}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {appointment.reason}
                            </p>
                            {appointment.notes && (
                              <p className="text-xs text-muted-foreground">
                                Notes: {appointment.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              appointment.status === "scheduled"
                                ? "bg-blue-100 text-blue-700"
                                : appointment.status === "completed"
                                  ? "bg-green-100 text-green-700"
                                  : appointment.status === "cancelled"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {appointment.status}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {appointment.duration} min
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-1">
            <UpcomingFollowUps
              followUps={upcomingFollowUps}
              overdueFollowUps={overdueFollowUps}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-1">
          <PendingReportsWidget
            pendingReports={pendingReports}
            overdueReports={overdueReports}
          />
        </div>
      </div>
    </div>
  );
}
