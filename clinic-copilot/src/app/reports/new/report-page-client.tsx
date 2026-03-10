"use client";

import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/dialog";
import { ReportForm } from "@/components/reports/report-form";

interface ReportPageClientProps {
  patientId?: string;
  patientName?: string;
}

export function ReportPageClient({ patientId, patientName }: ReportPageClientProps) {
  const router = useRouter();

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
    >
      <ReportForm
        preselectedPatientId={patientId}
        preselectedPatientName={patientName}
        onSuccess={() => router.back()}
      />
    </Dialog>
  );
}
