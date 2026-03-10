import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/actions/auth";
import { prisma } from "@/lib/prisma";
import { format, isPast, isFuture } from "date-fns";
import { Calendar, Clock, AlertCircle, CheckCircle2, History } from "lucide-react";

export const dynamic = "force-dynamic";

type FollowUpStatus = "scheduled" | "completed" | "overdue" | "cancelled";

const statusConfig: Record<FollowUpStatus, { 
  label: string; 
  variant: "default" | "secondary" | "destructive" | "outline";
  icon: typeof CheckCircle2;
}> = {
  scheduled: { label: "Scheduled", variant: "default", icon: Clock },
  completed: { label: "Completed", variant: "secondary", icon: CheckCircle2 },
  overdue: { label: "Overdue", variant: "destructive", icon: AlertCircle },
  cancelled: { label: "Cancelled", variant: "outline", icon: AlertCircle },
};

export default async function PatientFollowUpsPage() {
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
            <p className="text-muted-foreground">Profile setup required to view follow-ups</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const now = new Date();

  // Fetch all follow-ups for the patient
  const allFollowUps = await prisma.followUp.findMany({
    where: {
      patientId: patientId,
    },
    orderBy: {
      scheduledDate: "desc",
    },
  });

  // Separate into upcoming and past
  const upcomingFollowUps = allFollowUps
    .filter((fu) => {
      const scheduledDate = new Date(fu.scheduledDate);
      return (isFuture(scheduledDate) || fu.scheduledDate.toDateString() === now.toDateString()) && 
             (fu.status === "scheduled" || fu.status === "overdue");
    })
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

  const pastFollowUps = allFollowUps
    .filter((fu) => {
      const scheduledDate = new Date(fu.scheduledDate);
      return (isPast(scheduledDate) && fu.scheduledDate.toDateString() !== now.toDateString()) || 
             fu.status === "completed" || 
             fu.status === "cancelled";
    })
    .sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());

  // Check for overdue follow-ups and update status
  for (const followUp of upcomingFollowUps) {
    if (isPast(new Date(followUp.scheduledDate)) && followUp.status === "scheduled") {
      await prisma.followUp.update({
        where: { id: followUp.id },
        data: { status: "overdue" },
      });
      followUp.status = "overdue";
    }
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Calendar className="h-8 w-8" />
          Your Follow-Up Appointments
        </h1>
        <p className="text-muted-foreground">
          Track your scheduled appointments and view your appointment history
        </p>
      </div>

      {/* Upcoming Follow-Ups */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Upcoming Follow-Ups
            {upcomingFollowUps.length > 0 && (
              <Badge variant="default" className="ml-auto">
                {upcomingFollowUps.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingFollowUps.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-3 opacity-50" />
              <p className="font-medium">No upcoming follow-ups</p>
              <p className="text-sm mt-1">You're all caught up!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingFollowUps.map((followUp) => {
                const config = statusConfig[followUp.status as FollowUpStatus] ?? statusConfig.scheduled;
                const Icon = config.icon;
                const isOverdue = followUp.status === "overdue";

                return (
                  <div
                    key={followUp.id}
                    className={`p-4 rounded-lg border transition-all ${
                      isOverdue
                        ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
                        : "hover:bg-muted/50 hover:border-primary/50"
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <p className="font-semibold">
                            {format(new Date(followUp.scheduledDate), "EEEE, MMMM d, yyyy")}
                          </p>
                        </div>
                        <p className="text-sm font-medium text-foreground mb-1">
                          {followUp.reason}
                        </p>
                        {followUp.notes && (
                          <p className="text-sm text-muted-foreground mt-2 pl-6">
                            {followUp.notes}
                          </p>
                        )}
                      </div>
                      <Badge variant={config.variant} className="flex items-center gap-1 whitespace-nowrap">
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </div>
                    {isOverdue && (
                      <div className="mt-3 pt-3 border-t border-red-200 dark:border-red-900">
                        <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                          <AlertCircle className="h-4 w-4" />
                          Please contact the clinic to reschedule this appointment
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past Follow-Ups */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Past Follow-Ups
            {pastFollowUps.length > 0 && (
              <Badge variant="outline" className="ml-auto">
                {pastFollowUps.length}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pastFollowUps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="mx-auto h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">No past follow-ups</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pastFollowUps.map((followUp) => {
                const config = statusConfig[followUp.status as FollowUpStatus] ?? statusConfig.scheduled;
                const Icon = config.icon;

                return (
                  <div
                    key={followUp.id}
                    className="p-4 rounded-lg border bg-muted/30 opacity-90"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <p className="font-medium text-muted-foreground">
                            {format(new Date(followUp.scheduledDate), "MMM d, yyyy")}
                          </p>
                        </div>
                        <p className="text-sm font-medium mb-1">
                          {followUp.reason}
                        </p>
                        {followUp.notes && (
                          <p className="text-sm text-muted-foreground mt-2 pl-6">
                            {followUp.notes}
                          </p>
                        )}
                      </div>
                      <Badge variant={config.variant} className="flex items-center gap-1">
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reminder Section */}
      {upcomingFollowUps.length > 0 && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-1">Appointment Reminders</h3>
                <p className="text-sm text-muted-foreground">
                  Please arrive 10-15 minutes early for your appointment. If you need to reschedule,
                  contact our clinic at least 24 hours in advance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
