import { getPatients } from "@/lib/actions/patients";
import { PatientList } from "@/components/patients/patient-list";

export const dynamic = "force-dynamic";

export default async function PatientsPage() {
  const patients = await getPatients();

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <PatientList patients={patients} />
    </div>
  );
}
