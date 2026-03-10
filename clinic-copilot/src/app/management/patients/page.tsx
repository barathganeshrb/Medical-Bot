import { getPatientsWithDetails } from "@/lib/actions/patients";
import { ManagementPatientList } from "@/components/management/management-patient-list";

export const dynamic = "force-dynamic";

export default async function ManagementPatientsPage() {
  const patients = await getPatientsWithDetails();

  return <ManagementPatientList patients={patients} />;
}
