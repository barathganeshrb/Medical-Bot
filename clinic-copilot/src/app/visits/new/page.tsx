import { getPatients } from "@/lib/actions/patients";
import { VisitForm } from "@/components/visits/visit-form";

export const dynamic = "force-dynamic";

interface NewVisitPageProps {
  searchParams: Promise<{ patientId?: string }>;
}

export default async function NewVisitPage({ searchParams }: NewVisitPageProps) {
  const { patientId } = await searchParams;
  const patients = await getPatients();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New Visit</h1>
        <p className="text-muted-foreground">
          Document a patient visit with symptoms, diagnosis, and prescription.
        </p>
      </div>
      <VisitForm patients={patients} preselectedPatientId={patientId} />
    </div>
  );
}
