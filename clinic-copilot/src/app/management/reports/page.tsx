import { Metadata } from "next";
import { getReports } from "@/lib/actions/reports";
import { ReportsTable } from "./reports-table";
import { ReportsFilters } from "./reports-filters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lab Reports | Clinic Copilot",
  description: "Track and manage lab reports across all patients",
};

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { status?: string; priority?: string; search?: string };
}) {
  const reports = await getReports(searchParams.status);

  // Apply additional client-side filters
  let filteredReports = reports;

  if (searchParams.priority) {
    filteredReports = filteredReports.filter(
      (r) => r.priority === searchParams.priority
    );
  }

  if (searchParams.search) {
    const search = searchParams.search.toLowerCase();
    filteredReports = filteredReports.filter(
      (r) =>
        r.patient.name.toLowerCase().includes(search) ||
        r.testName.toLowerCase().includes(search)
    );
  }

  // Calculate statistics
  const stats = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "pending").length,
    received: reports.filter((r) => r.status === "received").length,
    reviewed: reports.filter((r) => r.status === "reviewed").length,
    overdue: reports.filter(
      (r) =>
        r.status === "pending" && new Date(r.expectedDate) < new Date()
    ).length,
    abnormal: reports.filter((r) => r.isAbnormal).length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Lab Reports</h1>
        <p className="text-muted-foreground">
          Track and manage lab reports across all patients
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">Total</div>
          <div className="mt-2 text-2xl font-bold">{stats.total}</div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Pending
          </div>
          <div className="mt-2 text-2xl font-bold text-yellow-600">
            {stats.pending}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Received
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-600">
            {stats.received}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Reviewed
          </div>
          <div className="mt-2 text-2xl font-bold text-green-600">
            {stats.reviewed}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Overdue
          </div>
          <div className="mt-2 text-2xl font-bold text-red-600">
            {stats.overdue}
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm font-medium text-muted-foreground">
            Abnormal
          </div>
          <div className="mt-2 text-2xl font-bold text-orange-600">
            {stats.abnormal}
          </div>
        </div>
      </div>

      {/* Filters */}
      <ReportsFilters
        currentStatus={searchParams.status}
        currentPriority={searchParams.priority}
        currentSearch={searchParams.search}
      />

      {/* Reports Table */}
      <div className="rounded-lg border bg-card">
        <ReportsTable reports={filteredReports} />
      </div>
    </div>
  );
}
