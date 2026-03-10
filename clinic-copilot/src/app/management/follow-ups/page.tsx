import { Metadata } from "next";
import { getFollowUps, getOverdueFollowUps } from "@/lib/actions/follow-ups";
import { FollowUpManagement } from "@/components/follow-ups/followup-management";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Follow-up Management | Clinic Copilot",
  description: "Manage patient follow-ups and scheduling",
};

export default async function FollowUpManagementPage() {
  const [allFollowUps, overdueFollowUps] = await Promise.all([
    getFollowUps(),
    getOverdueFollowUps(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Follow-up Management</h1>
        <p className="text-muted-foreground">
          Schedule, track, and manage patient follow-up appointments
        </p>
      </div>

      <FollowUpManagement 
        initialFollowUps={allFollowUps}
        overdueCount={overdueFollowUps.length}
      />
    </div>
  );
}
