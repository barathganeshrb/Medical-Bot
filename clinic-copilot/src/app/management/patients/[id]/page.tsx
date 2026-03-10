import { getPatient } from "@/lib/actions/patients";
import { getPatientVitals } from "@/lib/actions/vitals";
import { ManagementPatientProfile } from "@/components/management/management-patient-profile";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ManagementPatientPage({ params }: Props) {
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
          <p className="mt-2 text-muted-foreground">The patient doesn&apos;t exist or has been removed.</p>
        </div>
        <Button variant="outline" render={<Link href="/management/patients" />}>
          <ArrowLeft />
          Back to Patients
        </Button>
      </div>
    );
  }

  // Serialize Prisma Decimal types to numbers for client component
  const serializedVitals = vitals.map((v) => ({
    ...v,
    temperature: v.temperature ? Number(v.temperature) : null,
    weight: v.weight ? Number(v.weight) : null,
    height: v.height ? Number(v.height) : null,
  }));

  const serializedPatient = {
    ...patient,
    visitVitals: patient.visitVitals.map((v) => ({
      ...v,
      temperature: v.temperature ? Number(v.temperature) : null,
      weight: v.weight ? Number(v.weight) : null,
      height: v.height ? Number(v.height) : null,
    })),
  };

  return (
    <div className="flex flex-1 flex-col gap-6">
      <ManagementPatientProfile patient={serializedPatient} vitals={serializedVitals} />
    </div>
  );
}
