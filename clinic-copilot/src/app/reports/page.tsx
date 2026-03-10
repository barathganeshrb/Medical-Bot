import { getReports, getOverdueReports } from "@/lib/actions/reports";
import { ReportList } from "@/components/reports/report-list";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [reports, overdueReports] = await Promise.all([
    getReports(),
    getOverdueReports(),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
      <ReportList reports={reports} overdueReports={overdueReports} />
    </div>
  );
}
