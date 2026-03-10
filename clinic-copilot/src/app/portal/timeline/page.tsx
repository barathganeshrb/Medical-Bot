import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getVisits } from "@/lib/actions/visits";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Activity,
  Calendar,
  Clock,
  FileText,
  Stethoscope,
  CheckCircle2,
} from "lucide-react";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

type TimelineEvent = {
  id: string;
  type: "visit" | "followup" | "report" | "appointment";
  date: Date;
  title: string;
  description: string;
  status?: string;
};

export default async function HealthTimelinePage() {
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
              Profile setup required to view health timeline
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch all patient data in parallel
  const [visits, followUps, reports, appointments] = await Promise.all([
    getVisits(patientId),
    prisma.followUp.findMany({
      where: { patientId },
      orderBy: { scheduledDate: "desc" },
    }),
    prisma.report.findMany({
      where: { patientId },
      orderBy: { expectedDate: "desc" },
    }),
    prisma.appointment.findMany({
      where: { patientId },
      include: { doctor: { select: { name: true } } },
      orderBy: { dateTime: "desc" },
    }),
  ]);

  // Build unified timeline
  const events: TimelineEvent[] = [];

  visits.forEach((v) =>
    events.push({
      id: `visit-${v.id}`,
      type: "visit",
      date: v.visitDate,
      title: v.diagnosis || "Medical Visit",
      description: v.symptoms || "",
      status: "completed",
    })
  );

  followUps.forEach((f) =>
    events.push({
      id: `followup-${f.id}`,
      type: "followup",
      date: f.scheduledDate,
      title: f.reason || "Follow-up",
      description: f.notes || "",
      status: f.status,
    })
  );

  reports.forEach((r) =>
    events.push({
      id: `report-${r.id}`,
      type: "report",
      date: r.expectedDate,
      title: r.testName,
      description: r.labName || "",
      status: r.status,
    })
  );

  appointments.forEach((a) =>
    events.push({
      id: `apt-${a.id}`,
      type: "appointment",
      date: a.dateTime,
      title: a.reason || "Appointment",
      description: a.doctor?.name ? `Dr. ${a.doctor.name}` : "",
      status: a.status,
    })
  );

  // Sort by date descending
  events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const iconMap = {
    visit: Stethoscope,
    followup: Clock,
    report: FileText,
    appointment: Calendar,
  };

  const colorMap = {
    visit: "bg-blue-100 text-blue-600",
    followup: "bg-orange-100 text-orange-600",
    report: "bg-purple-100 text-purple-600",
    appointment: "bg-green-100 text-green-600",
  };

  const labelMap = {
    visit: "Visit",
    followup: "Follow-up",
    report: "Lab Report",
    appointment: "Appointment",
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Activity className="h-8 w-8" />
          Health Timeline
        </h1>
        <p className="text-muted-foreground">
          A chronological view of all your health events
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Stethoscope className="mx-auto h-5 w-5 text-blue-600 mb-1" />
            <p className="text-2xl font-bold">{visits.length}</p>
            <p className="text-xs text-muted-foreground">Visits</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="mx-auto h-5 w-5 text-green-600 mb-1" />
            <p className="text-2xl font-bold">{appointments.length}</p>
            <p className="text-xs text-muted-foreground">Appointments</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="mx-auto h-5 w-5 text-orange-600 mb-1" />
            <p className="text-2xl font-bold">{followUps.length}</p>
            <p className="text-xs text-muted-foreground">Follow-ups</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <FileText className="mx-auto h-5 w-5 text-purple-600 mb-1" />
            <p className="text-2xl font-bold">{reports.length}</p>
            <p className="text-xs text-muted-foreground">Reports</p>
          </CardContent>
        </Card>
      </div>

      {/* Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>All Events</CardTitle>
          <CardDescription>
            {events.length > 0
              ? `${events.length} events in your health record`
              : "No events recorded yet"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="mx-auto h-12 w-12 mb-3 opacity-50" />
              <p>Your health timeline will appear here as records are added.</p>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />

              <div className="space-y-4">
                {events.map((event) => {
                  const Icon = iconMap[event.type];
                  const colors = colorMap[event.type];
                  const label = labelMap[event.type];

                  return (
                    <div key={event.id} className="relative flex gap-4 pl-2">
                      {/* Icon */}
                      <div
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colors}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 rounded-lg border p-3 pb-3">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <p className="font-semibold text-sm">{event.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(event.date), "MMM d, yyyy · h:mm a")}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {label}
                            </Badge>
                            {event.status && (
                              <Badge
                                variant={
                                  event.status === "completed" || event.status === "received"
                                    ? "secondary"
                                    : event.status === "overdue"
                                    ? "destructive"
                                    : "default"
                                }
                                className="text-xs"
                              >
                                {event.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {event.description}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
