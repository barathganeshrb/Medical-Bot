import { getPatient } from "@/lib/actions/patients";
import { PatientProfile } from "@/components/patients/patient-profile";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PatientPageProps {
  params: Promise<{ id: string }>;
}

export default async function PatientPage({ params }: PatientPageProps) {
  const { id } = await params;
  const patient = await getPatient(id);

  if (!patient) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold">Patient Not Found</h2>
          <p className="mt-2 text-muted-foreground">
            The patient you&apos;re looking for doesn&apos;t exist or has been
            removed.
          </p>
        </div>
        <Button variant="outline" render={<Link href="/patients" />}>
          <ArrowLeft />
          Back to Patients
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <PatientProfile patient={patient} />
    </div>
  );
}
