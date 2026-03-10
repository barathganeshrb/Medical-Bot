import { getPatients } from "@/lib/actions/patients";
import { FollowUpForm } from "@/components/follow-ups/followup-form";

export const dynamic = "force-dynamic";

interface NewFollowUpPageProps {
  searchParams: Promise<{ patientId?: string }>;
}

export default async function NewFollowUpPage({
  searchParams,
}: NewFollowUpPageProps) {
  const { patientId } = await searchParams;
  const patients = await getPatients();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Schedule Follow-Up
        </h1>
        <p className="text-muted-foreground">
          Schedule a follow-up appointment for a patient.
        </p>
      </div>
      <FollowUpForm patients={patients} preselectedPatientId={patientId} />
    </div>
  );
}
