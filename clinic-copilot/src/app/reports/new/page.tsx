import { getPatient } from "@/lib/actions/patients";
import { ReportPageClient } from "./report-page-client";

export const dynamic = "force-dynamic";

interface NewReportPageProps {
  searchParams: Promise<{ patientId?: string }>;
}

export default async function NewReportPage({
  searchParams,
}: NewReportPageProps) {
  const { patientId } = await searchParams;
  const patient = patientId ? await getPatient(patientId) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Add Lab Report</h1>
        <p className="text-muted-foreground">
          Track a new lab test or report for a patient.
        </p>
      </div>
      <ReportPageClient
        patientId={patientId}
        patientName={patient?.name}
      />
    </div>
  );
}
