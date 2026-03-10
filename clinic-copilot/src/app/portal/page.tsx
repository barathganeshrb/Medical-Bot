import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { getCurrentUser } from "@/lib/actions/auth";
import { getUpcomingAppointments } from "@/lib/actions/appointments";
import { getVisits } from "@/lib/actions/visits";
import { getUpcomingFollowUps } from "@/lib/actions/follow-ups";
import { getPendingReports } from "@/lib/actions/reports";
import { getLatestVitals } from "@/lib/actions/vitals";
import { PatientStatsCards } from "@/components/dashboard/patient-stats-cards";
import {
  Calendar,
  FileText,
  Activity,
  Clock,
  User,
  ArrowRight,
  AlertCircle,
  Pill,
  Heart,
  Thermometer,
  Droplets,
  Weight,
  Ruler,
} from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function PatientPortalDashboard() {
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
            <h2 className="text-xl font-semibold mb-2">Profile Setup Required</h2>
            <p className="text-muted-foreground">
              Your account is not linked to a patient profile. Please contact the clinic to complete your registration.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch all patient data in parallel
  const [appointments, visits, followUps, pendingReports, latestVitals] = await Promise.all([
    getUpcomingAppointments(patientId),
    getVisits(patientId),
    getUpcomingFollowUps(7),
    getPendingReports(),
    getLatestVitals(patientId),
  ]);

  // Filter to this patient's data only
  const patientAppointments = appointments.slice(0, 3);
  const recentVisits = visits.slice(0, 3);
  const patientFollowUps = followUps
    .filter((fu) => fu.patientId === patientId)
    .slice(0, 3);
  const patientPendingReports = pendingReports.filter(
    (report) => report.patientId === patientId
  );

  // Stats for patient cards
  const nextAppointment = appointments[0];
  const nextAppointmentDate = nextAppointment
    ? format(new Date(nextAppointment.dateTime), "MMM d, h:mm a")
    : null;
  const allFollowUps = followUps.filter((fu) => fu.patientId === patientId);
  const activePrescriptions = visits.filter(
    (v) => v.prescription && v.prescription.trim() !== ""
  ).length;

  return (
    <div className="container mx-auto py-8 px-4 space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user.name || user.email || "Patient"}! 👋
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your health information and upcoming appointments.
        </p>
      </div>

      {/* Patient Stats Cards */}
      <PatientStatsCards
        nextAppointmentDate={nextAppointmentDate}
        pendingReports={patientPendingReports.length}
        upcomingFollowUps={allFollowUps.length}
        activePrescriptions={activePrescriptions}
      />

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Link href="/portal/appointments">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Appointments</h3>
                <p className="text-sm text-muted-foreground">Book & manage</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/portal/visits">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                <Activity className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Medical History</h3>
                <p className="text-sm text-muted-foreground">View past visits</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/portal/reports">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
                <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Lab Results</h3>
                <p className="text-sm text-muted-foreground">Check reports</p>
              </div>
              {patientPendingReports.length > 0 && (
                <Badge variant="destructive">{patientPendingReports.length}</Badge>
              )}
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/portal/prescriptions">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                <Pill className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Prescriptions</h3>
                <p className="text-sm text-muted-foreground">View medications</p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Latest Vitals */}
      {latestVitals && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" />
              Latest Vitals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-3">
              {latestVitals.bloodPressure && (
                <Badge variant="secondary" className="gap-1">
                  <Heart className="h-3 w-3 text-red-500" />
                  BP: {latestVitals.bloodPressure}
                </Badge>
              )}
              {latestVitals.heartRate != null && (
                <Badge variant="secondary" className="gap-1">
                  <Activity className="h-3 w-3 text-orange-500" />
                  HR: {latestVitals.heartRate} bpm
                </Badge>
              )}
              {latestVitals.temperature != null && (
                <Badge variant="secondary" className="gap-1">
                  <Thermometer className="h-3 w-3 text-red-500" />
                  Temp: {Number(latestVitals.temperature).toFixed(1)}°F
                </Badge>
              )}
              {latestVitals.spo2 != null && (
                <Badge variant="secondary" className="gap-1">
                  <Droplets className="h-3 w-3 text-blue-500" />
                  SpO₂: {latestVitals.spo2}%
                </Badge>
              )}
              {latestVitals.weight != null && (
                <Badge variant="secondary" className="gap-1">
                  <Weight className="h-3 w-3 text-green-500" />
                  {Number(latestVitals.weight).toFixed(1)} kg
                </Badge>
              )}
              {latestVitals.height != null && (
                <Badge variant="secondary" className="gap-1">
                  <Ruler className="h-3 w-3 text-purple-500" />
                  {Number(latestVitals.height).toFixed(1)} cm
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Recorded on {format(new Date(latestVitals.visitDate), "MMM d, yyyy 'at' h:mm a")}
              </p>
              <Link href="/portal/visits">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Upcoming Appointments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patientAppointments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="mx-auto h-12 w-12 mb-3 opacity-50" />
                <p>No upcoming appointments scheduled.</p>
                <Link href="/portal/appointments">
                  <Button variant="link" className="mt-2">
                    Book your first appointment
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {patientAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-start gap-3 p-3 rounded-lg border"
                  >
                    <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                      <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">
                        {format(new Date(appointment.dateTime), "EEEE, MMMM d, yyyy")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(appointment.dateTime), "h:mm a")} • {appointment.duration} min
                      </p>
                      {appointment.reason && (
                        <p className="text-sm mt-1">{appointment.reason}</p>
                      )}
                      {appointment.doctor && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <User className="h-3 w-3" />
                          Dr. {appointment.doctor.name}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={
                        appointment.status === "scheduled"
                          ? "default"
                          : appointment.status === "completed"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {appointment.status}
                    </Badge>
                  </div>
                ))}
                {appointments.length > 3 && (
                  <>
                    <Separator />
                    <Link href="/portal/appointments">
                      <Button variant="ghost" className="w-full">
                        View all appointments
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Visits */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentVisits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="mx-auto h-12 w-12 mb-3 opacity-50" />
                <p>No visit history yet.</p>
                <p className="text-sm mt-2">Your medical records will appear here after your first visit.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="p-3 rounded-lg border"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold">
                        {format(new Date(visit.visitDate), "MMM d, yyyy")}
                      </p>
                      {visit.patient && (
                        <Badge variant="outline" className="text-xs">
                          {visit.patient.name}
                        </Badge>
                      )}
                    </div>
                    {visit.diagnosis && (
                      <p className="text-sm mb-1">
                        <span className="font-medium">Diagnosis:</span> {visit.diagnosis}
                      </p>
                    )}
                    {visit.symptoms && (
                      <p className="text-sm text-muted-foreground">
                        {visit.symptoms}
                      </p>
                    )}
                  </div>
                ))}
                {visits.length > 3 && (
                  <>
                    <Separator />
                    <Link href="/portal/visits">
                      <Button variant="ghost" className="w-full">
                        View full medical history
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Lab Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Lab Results
              {patientPendingReports.length > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {patientPendingReports.length} pending
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patientPendingReports.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-3 opacity-50" />
                <p>No pending lab results.</p>
                <p className="text-sm mt-2">All your test results are up to date.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {patientPendingReports.slice(0, 5).map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div>
                      <p className="font-medium">{report.testName}</p>
                      <p className="text-sm text-muted-foreground">
                        {report.labName}
                      </p>
                      {report.expectedDate && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Expected: {format(new Date(report.expectedDate), "MMM d, yyyy")}
                        </p>
                      )}
                    </div>
                    <Badge variant="secondary">{report.status}</Badge>
                  </div>
                ))}
                <Separator />
                <Link href="/portal/reports">
                  <Button variant="ghost" className="w-full">
                    View all lab results
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Follow-ups */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Upcoming Follow-ups
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patientFollowUps.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="mx-auto h-12 w-12 mb-3 opacity-50" />
                <p>No follow-up appointments scheduled.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {patientFollowUps.map((followUp) => (
                  <div
                    key={followUp.id}
                    className="p-3 rounded-lg border"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold">
                        {format(new Date(followUp.scheduledDate), "MMM d, yyyy")}
                      </p>
                      <Badge
                        variant={
                          followUp.status === "scheduled"
                            ? "default"
                            : followUp.status === "completed"
                            ? "secondary"
                            : followUp.status === "overdue"
                            ? "destructive"
                            : "outline"
                        }
                      >
                        {followUp.status}
                      </Badge>
                    </div>
                    {followUp.reason && (
                      <p className="text-sm text-muted-foreground">{followUp.reason}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
