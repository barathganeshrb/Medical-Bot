import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getVisits } from "@/lib/actions/visits";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Pill, Calendar, Stethoscope, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function PrescriptionsPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "patient") {
    redirect("/login");
  }

  const patientId = user.patientId;

  if (!patientId) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="py-8 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-yellow-500 mb-4" />
            <p className="text-muted-foreground">
              Profile setup required to view prescriptions
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const visits = await getVisits(patientId);

  // Extract prescriptions from visits that have prescription data
  const prescriptions = visits
    .filter((visit) => visit.prescription && visit.prescription.trim() !== "")
    .map((visit) => ({
      id: visit.id,
      date: visit.visitDate,
      diagnosis: visit.diagnosis,
      prescription: visit.prescription,
      notes: visit.notes,
    }));

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Pill className="h-8 w-8" />
          My Prescriptions
        </h1>
        <p className="text-muted-foreground">
          All medications prescribed during your visits
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <Pill className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Prescriptions</p>
              <p className="text-2xl font-bold">{prescriptions.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Latest Prescription</p>
              <p className="text-2xl font-bold">
                {prescriptions.length > 0
                  ? format(new Date(prescriptions[0].date), "MMM d")
                  : "None"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Prescription List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Prescription History
          </CardTitle>
          <CardDescription>
            {prescriptions.length > 0
              ? "Your prescriptions from most recent to oldest"
              : "No prescriptions recorded yet"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {prescriptions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Pill className="mx-auto h-12 w-12 mb-3 opacity-50" />
              <p>No prescriptions yet.</p>
              <p className="text-sm mt-2">
                Prescriptions will appear here after your doctor records them during a visit.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((rx) => (
                <div key={rx.id} className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-lg">{rx.diagnosis}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(rx.date), "EEEE, MMMM d, yyyy")}
                      </p>
                    </div>
                    <Badge variant="outline">Visit</Badge>
                  </div>

                  <div className="bg-muted/50 rounded-md p-3">
                    <p className="text-sm font-medium text-muted-foreground mb-1">
                      Medications Prescribed:
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{rx.prescription}</p>
                  </div>

                  {rx.notes && (
                    <div className="text-sm">
                      <span className="font-medium text-muted-foreground">
                        Doctor&apos;s Notes:{" "}
                      </span>
                      <span>{rx.notes}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
