import { getPatient } from "@/lib/actions/patients";
import { getPatientVitals } from "@/lib/actions/vitals";
import { RecordVitalsForm } from "@/components/management/record-vitals-form";
import { VitalsHistory } from "@/components/management/vitals-history";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function RecordVitalsPage({ params }: Props) {
  const { id } = await params;
  const [patient, vitals] = await Promise.all([
    getPatient(id),
    getPatientVitals(id),
  ]);

  if (!patient) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Patient Not Found</h2>
        </div>
        <Button variant="outline" render={<Link href="/management/patients" />}>
          <ArrowLeft /> Back to Patients
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href={`/management/patients/${id}`} />}
        >
          <ArrowLeft className="size-4" /> Back to Patient
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Record Vitals</h1>
        <p className="text-muted-foreground">
          Recording vitals for <strong>{patient.name}</strong> (
          {patient.patientUid})
        </p>
      </div>

      <RecordVitalsForm patientId={id} patientName={patient.name} />

      {vitals.length > 0 && <VitalsHistory vitals={vitals} />}
    </div>
  );
}
