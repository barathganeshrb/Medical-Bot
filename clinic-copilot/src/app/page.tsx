import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getTodayVisits, getRecentVisits, getVisitsThisWeek } from "@/lib/actions/visits";
import {
  getUpcomingFollowUps,
  getOverdueFollowUps,
} from "@/lib/actions/follow-ups";
import { getPendingReports, getOverdueReports } from "@/lib/actions/reports";
import { getPatients } from "@/lib/actions/patients";

import { MorningBriefing } from "@/components/dashboard/morning-briefing";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TodayPatients } from "@/components/dashboard/today-patients";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { UpcomingFollowUps } from "@/components/dashboard/upcoming-followups";
import { PendingReportsWidget } from "@/components/dashboard/pending-reports-widget";
import { RealtimeRefresh } from "@/components/dashboard/realtime-refresh";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Redirect users to their role-specific dashboard
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role === "staff") {
    redirect("/management");
  }

  if (user.role === "patient") {
    redirect("/portal");
  }

  // Doctor/admin users see the main dashboard
  const [
    todayVisits,
    recentVisits,
    visitsThisWeek,
    upcomingFollowUps,
    overdueFollowUps,
    pendingReports,
    overdueReports,
    patients,
  ] = await Promise.all([
    getTodayVisits(),
    getRecentVisits(10),
    getVisitsThisWeek(),
    getUpcomingFollowUps(),
    getOverdueFollowUps(),
    getPendingReports(),
    getOverdueReports(),
    getPatients(),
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
            <TodayPatients visits={todayVisits} />
          </div>
          <div className="lg:col-span-1">
            <ActivityFeed recentVisits={recentVisits} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <UpcomingFollowUps
            followUps={upcomingFollowUps}
            overdueFollowUps={overdueFollowUps}
          />
          <PendingReportsWidget
            pendingReports={pendingReports}
            overdueReports={overdueReports}
          />
        </div>
      </div>
    </div>
  );
}
