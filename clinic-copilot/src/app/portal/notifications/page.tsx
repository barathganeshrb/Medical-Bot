import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  Bell,
  Calendar,
  Clock,
  FileText,
  CheckCircle2,
} from "lucide-react";
import { format, isPast, isFuture, differenceInDays } from "date-fns";

export const dynamic = "force-dynamic";

type Notification = {
  id: string;
  type: "overdue_followup" | "upcoming_followup" | "pending_report" | "upcoming_appointment";
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  date: Date;
};

export default async function NotificationsPage() {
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
              Profile setup required to view notifications
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const now = new Date();
  const weekFromNow = new Date();
  weekFromNow.setDate(weekFromNow.getDate() + 7);

  // Fetch data for notifications
  const [followUps, reports, appointments, persistedNotifications] = await Promise.all([
    prisma.followUp.findMany({
      where: { patientId, status: { in: ["scheduled", "overdue"] } },
      orderBy: { scheduledDate: "asc" },
    }),
    prisma.report.findMany({
      where: { patientId, status: "pending" },
      orderBy: { expectedDate: "asc" },
    }),
    prisma.appointment.findMany({
      where: {
        patientId,
        status: "scheduled",
        dateTime: { gte: now, lte: weekFromNow },
      },
      include: { doctor: { select: { name: true } } },
      orderBy: { dateTime: "asc" },
    }),
    prisma.notification.findMany({
      where: { patientId, isRead: false },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  // Build notifications
  const notifications: Notification[] = [];

  // Overdue follow-ups (high priority)
  followUps
    .filter((fu) => isPast(new Date(fu.scheduledDate)))
    .forEach((fu) =>
      notifications.push({
        id: `overdue-fu-${fu.id}`,
        type: "overdue_followup",
        priority: "high",
        title: "Overdue Follow-up",
        description: `${fu.reason || "Follow-up appointment"} was due on ${format(
          new Date(fu.scheduledDate),
          "MMM d, yyyy"
        )}. Please contact the clinic to reschedule.`,
        date: fu.scheduledDate,
      })
    );

  // Upcoming follow-ups (medium priority)
  followUps
    .filter((fu) => isFuture(new Date(fu.scheduledDate)))
    .forEach((fu) => {
      const daysUntil = differenceInDays(new Date(fu.scheduledDate), now);
      notifications.push({
        id: `upcoming-fu-${fu.id}`,
        type: "upcoming_followup",
        priority: daysUntil <= 2 ? "medium" : "low",
        title: "Upcoming Follow-up",
        description: `${fu.reason || "Follow-up"} scheduled for ${format(
          new Date(fu.scheduledDate),
          "EEEE, MMM d, yyyy"
        )} (${daysUntil === 0 ? "today" : `in ${daysUntil} day${daysUntil !== 1 ? "s" : ""}`}).`,
        date: fu.scheduledDate,
      });
    });

  // Pending reports (medium priority)
  reports.forEach((report) => {
    const isOverdue = isPast(new Date(report.expectedDate));
    notifications.push({
      id: `report-${report.id}`,
      type: "pending_report",
      priority: isOverdue ? "high" : "medium",
      title: isOverdue ? "Overdue Lab Report" : "Pending Lab Report",
      description: `${report.testName}${report.labName ? ` from ${report.labName}` : ""} — expected by ${format(
        new Date(report.expectedDate),
        "MMM d, yyyy"
      )}.`,
      date: report.expectedDate,
    });
  });

  // Upcoming appointments (low priority)
  appointments.forEach((apt) => {
    const daysUntil = differenceInDays(new Date(apt.dateTime), now);
    notifications.push({
      id: `apt-${apt.id}`,
      type: "upcoming_appointment",
      priority: daysUntil <= 1 ? "medium" : "low",
      title: "Upcoming Appointment",
      description: `${apt.reason || "Appointment"}${
        apt.doctor?.name ? ` with Dr. ${apt.doctor.name}` : ""
      } on ${format(new Date(apt.dateTime), "EEEE, MMM d 'at' h:mm a")}.`,
      date: apt.dateTime,
    });
  });

  // Persisted in-app notifications (from email/SMS system)
  persistedNotifications.forEach((pn) => {
    const isReminder = pn.type === "followup_reminder";
    notifications.push({
      id: `notif-${pn.id}`,
      type: isReminder ? "upcoming_followup" : "upcoming_followup",
      priority: isReminder ? "medium" : "low",
      title: pn.title,
      description: pn.message,
      date: pn.createdAt,
    });
  });

  // Sort: high priority first, then by date
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  notifications.sort(
    (a, b) =>
      priorityOrder[a.priority] - priorityOrder[b.priority] ||
      new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const highCount = notifications.filter((n) => n.priority === "high").length;

  const iconMap = {
    overdue_followup: AlertCircle,
    upcoming_followup: Clock,
    pending_report: FileText,
    upcoming_appointment: Calendar,
  };

  const colorMap = {
    high: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30",
    medium: "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30",
    low: "",
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <Bell className="h-8 w-8" />
          Notifications
          {highCount > 0 && (
            <Badge variant="destructive">{highCount} urgent</Badge>
          )}
        </h1>
        <p className="text-muted-foreground">
          Stay updated on your health events and reminders
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {notifications.length > 0
              ? `${notifications.length} Active Notification${notifications.length !== 1 ? "s" : ""}`
              : "All Clear!"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-3 text-green-500" />
              <p className="font-medium">You&apos;re all caught up!</p>
              <p className="text-sm mt-2">
                No pending notifications. We&apos;ll alert you when something needs your attention.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => {
                const Icon = iconMap[notif.type];
                const borderColor = colorMap[notif.priority];

                return (
                  <div
                    key={notif.id}
                    className={`flex items-start gap-3 rounded-lg border p-4 ${borderColor}`}
                  >
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        notif.priority === "high"
                          ? "bg-red-100 text-red-600"
                          : notif.priority === "medium"
                          ? "bg-orange-100 text-orange-600"
                          : "bg-blue-100 text-blue-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm">{notif.title}</p>
                        <Badge
                          variant={
                            notif.priority === "high"
                              ? "destructive"
                              : notif.priority === "medium"
                              ? "default"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {notif.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {notif.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
