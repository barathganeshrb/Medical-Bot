import { getFollowUps, getOverdueFollowUps } from "@/lib/actions/follow-ups";
import { FollowUpList } from "@/components/follow-ups/followup-list";

export const dynamic = "force-dynamic";

export default async function FollowUpsPage() {
  const [followUps, overdueFollowUps] = await Promise.all([
    getFollowUps(),
    getOverdueFollowUps(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Follow-Ups</h1>
        <p className="text-muted-foreground">
          Manage and track patient follow-up appointments.
        </p>
      </div>
      <FollowUpList initialFollowUps={followUps} overdueFollowUps={overdueFollowUps} />
    </div>
  );
}
