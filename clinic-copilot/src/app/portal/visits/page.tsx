import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getVisits } from "@/lib/actions/visits";
import { getPatientVitals } from "@/lib/actions/vitals";
import { VitalsHistory } from "@/components/management/vitals-history";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  Activity,
  Stethoscope,
  FileText,
  Printer,
  Download,
  Sparkles,
  Calendar,
  Heart,
} from "lucide-react";
import { VisitHistory } from "@/components/visits/visit-history";
import { format, subMonths, isAfter } from "date-fns";

export const dynamic = "force-dynamic";

export default async function VisitHistoryPage() {
  // 1. Authentication & Authorization
  const user = await getCurrentUser();
  
  if (!user || user.role !== "patient") {
    redirect("/login");
  }

  const patientId = user.patientId;

  // 2. Check if patient profile exists
  if (!patientId) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-12 w-12 text-yellow-600" />
            <div>
              <h2 className="text-xl font-semibold text-yellow-900">
                Profile Setup Required
              </h2>
              <p className="mt-2 text-muted-foreground">
                Your account is not linked to a patient profile. Please contact
                the clinic to complete your registration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 3. Fetch visits and vitals for the patient
  const [rawVisits, vitals] = await Promise.all([
    getVisits(patientId),
    getPatientVitals(patientId),
  ]);

  // Transform visits to match the component's expected type
  const visits = rawVisits.map((visit) => ({
    id: visit.id,
    symptoms: visit.symptoms,
    diagnosis: visit.diagnosis,
    prescription: visit.prescription,
    notes: visit.notes,
    vitals: visit.vitals as {
      bp?: string;
      pulse?: string;
      temp?: string;
      weight?: string;
    } | null,
    visitDate: visit.visitDate,
    aiSummary: visit.aiSummary,
  }));

  // 4. Calculate statistics
  const totalVisits = visits.length;
  const recentDate = subMonths(new Date(), 6);
  const recentVisits = visits.filter((v) =>
    isAfter(new Date(v.visitDate), recentDate)
  );
  const visitsWithAI = visits.filter((v) => v.aiSummary).length;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">
              My Medical History
            </h1>
            <p className="text-muted-foreground">
              View your complete visit history, diagnoses, and treatment
              records
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.print();
              }
            }}
            className="no-print"
          >
            <Printer className="mr-2 h-4 w-4" />
            Print History
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Stethoscope className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Visits
                </p>
                <p className="text-2xl font-bold">{totalVisits}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Last 6 Months
                </p>
                <p className="text-2xl font-bold">{recentVisits.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <Sparkles className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  AI Summaries
                </p>
                <p className="text-2xl font-bold">{visitsWithAI}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100">
                <Heart className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Vitals Records
                </p>
                <p className="text-2xl font-bold">{vitals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Card - Patient-Friendly Language */}
      <Card className="mb-6 border-blue-200 bg-blue-50/50">
        <CardContent className="flex items-start gap-3 p-4">
          <FileText className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />
          <div className="space-y-1 text-sm">
            <p className="font-medium text-blue-900">
              Understanding Your Visit Records
            </p>
            <p className="text-blue-800/80">
              Each visit record includes the symptoms you reported, the
              diagnosis given by your doctor, prescribed medications, and any
              additional notes. Click on any visit to see the full details and
              AI-generated summaries in easy-to-understand language.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Vitals History */}
      {vitals.length > 0 && (
        <div className="mb-6">
          <VitalsHistory vitals={vitals} />
        </div>
      )}

      {/* Visit History List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Visit Records
          </CardTitle>
          <CardDescription>
            {totalVisits > 0
              ? "Your visits are shown in reverse chronological order (most recent first)"
              : "No visits recorded yet"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <VisitHistory visits={visits} />
        </CardContent>
      </Card>

      {/* Print-only Header */}
      <div className="print-only hidden">
        <div className="mb-8 border-b pb-4">
          <h1 className="text-2xl font-bold">Medical Visit History</h1>
          <p className="text-sm text-gray-600">
            Generated on {format(new Date(), "PPP")}
          </p>
          {user.email && (
            <p className="text-sm text-gray-600">Patient: {user.email}</p>
          )}
        </div>
      </div>

      {/* Print-only Footer */}
      <div className="print-only hidden">
        <div className="mt-8 border-t pt-4 text-center text-xs text-gray-500">
          <p>
            This is a confidential medical record. Please keep it secure and do
            not share without authorization.
          </p>
        </div>
      </div>
    </div>
  );
}
