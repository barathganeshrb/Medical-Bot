import { getAppointments } from "@/lib/actions/appointments";
import { getPatients } from "@/lib/actions/patients";
import { getDoctors } from "@/lib/actions/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  PlusIcon,
  CheckCircle2Icon,
  XCircleIcon,
  CalendarDaysIcon,
  ListIcon,
} from "lucide-react";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import { AppointmentFilters } from "@/components/appointments/appointment-filters";
import { CreateAppointmentDialog } from "@/components/appointments/create-appointment-dialog";
import { AppointmentActions } from "@/components/appointments/appointment-actions";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  status?: string;
  date?: string;
  view?: "calendar" | "list";
}>;

export default async function AppointmentsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const status = searchParams.status;
  const dateFilter = searchParams.date;
  const view = searchParams.view || "list";

  // Prepare filters
  const filters: any = {};
  if (status && status !== "all") {
    filters.status = status;
  }
  if (dateFilter) {
    const date = new Date(dateFilter);
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    filters.fromDate = startOfDay;
    filters.toDate = endOfDay;
  }

  // Fetch data
  const [appointments, patients, doctors] = await Promise.all([
    getAppointments(filters),
    getPatients(),
    getDoctors(),
  ]);

  // Group appointments by date for calendar view
  const appointmentsByDate = appointments.reduce(
    (acc: Record<string, typeof appointments>, appointment) => {
      const dateKey = format(new Date(appointment.dateTime), "yyyy-MM-dd");
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(appointment);
      return acc;
    },
    {}
  );

  // Get unique dates sorted
  const uniqueDates = Object.keys(appointmentsByDate).sort();

  // Calculate statistics
  const stats = {
    total: appointments.length,
    scheduled: appointments.filter((a) => a.status === "scheduled").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
    today: appointments.filter((a) => isToday(new Date(a.dateTime))).length,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="mt-1 text-muted-foreground">
            Manage and schedule patient appointments
          </p>
        </div>
        <CreateAppointmentDialog patients={patients} doctors={doctors}>
          <Button size="lg">
            <PlusIcon className="mr-2 h-5 w-5" />
            New Appointment
          </Button>
        </CreateAppointmentDialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <CalendarDaysIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <ClockIcon className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.scheduled}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <CalendarIcon className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.today}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2Icon className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <XCircleIcon className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.cancelled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <AppointmentFilters currentStatus={status} currentDate={dateFilter} currentView={view} />

      {/* Appointments List/Calendar View */}
      {view === "calendar" ? (
        // Calendar View - Group by Date
        <div className="space-y-6">
          {uniqueDates.length === 0 ? (
            <Card>
              <CardContent className="flex min-h-[200px] items-center justify-center">
                <div className="text-center">
                  <CalendarDaysIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No appointments found</h3>
                  <p className="text-muted-foreground">
                    Create your first appointment to get started
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            uniqueDates.map((dateKey) => {
              const date = new Date(dateKey);
              const dayAppointments = appointmentsByDate[dateKey];

              return (
                <Card key={dateKey}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CalendarIcon className="h-5 w-5" />
                      {format(date, "EEEE, MMMM d, yyyy")}
                      {isToday(date) && (
                        <Badge variant="secondary" className="ml-2">
                          Today
                        </Badge>
                      )}
                      {isTomorrow(date) && (
                        <Badge variant="secondary" className="ml-2">
                          Tomorrow
                        </Badge>
                      )}
                      <span className="ml-auto text-sm font-normal text-muted-foreground">
                        {dayAppointments.length}{" "}
                        {dayAppointments.length === 1 ? "appointment" : "appointments"}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {dayAppointments.map((appointment) => {
                      const appointmentDate = new Date(appointment.dateTime);
                      const isOverdue =
                        isPast(appointmentDate) && appointment.status === "scheduled";

                      return (
                        <div
                          key={appointment.id}
                          className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                        >
                          {/* Time */}
                          <div className="flex flex-col items-center">
                            <ClockIcon className="h-5 w-5 text-muted-foreground" />
                            <span className="mt-1 text-sm font-medium">
                              {format(appointmentDate, "h:mm a")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {appointment.duration}m
                            </span>
                          </div>

                          {/* Details */}
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <UserIcon className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{appointment.patient.name}</span>
                              <StatusBadge status={appointment.status} isOverdue={isOverdue} />
                            </div>
                            <p className="text-sm text-muted-foreground">
                              <strong>Reason:</strong> {appointment.reason}
                            </p>
                            {appointment.doctor && (
                              <p className="text-sm text-muted-foreground">
                                <strong>Doctor:</strong> {appointment.doctor.name || "Unknown"}
                              </p>
                            )}
                            {appointment.notes && (
                              <p className="text-sm text-muted-foreground">
                                <strong>Notes:</strong> {appointment.notes}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Patient: {appointment.patient.phone || "N/A"}
                              {appointment.patient.email && ` • ${appointment.patient.email}`}
                            </p>
                          </div>

                          {/* Actions */}
                          <AppointmentActions
                            appointment={appointment}
                            patients={patients}
                            doctors={doctors}
                          />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      ) : (
        // List View - All appointments
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListIcon className="h-5 w-5" />
              All Appointments
              <span className="ml-auto text-sm font-normal text-muted-foreground">
                {appointments.length}{" "}
                {appointments.length === 1 ? "appointment" : "appointments"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <div className="text-center">
                  <CalendarDaysIcon className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-semibold">No appointments found</h3>
                  <p className="text-muted-foreground">
                    Adjust filters or create a new appointment
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((appointment) => {
                  const appointmentDate = new Date(appointment.dateTime);
                  const isOverdue =
                    isPast(appointmentDate) && appointment.status === "scheduled";

                  return (
                    <div
                      key={appointment.id}
                      className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                    >
                      {/* Date & Time */}
                      <div className="flex flex-col items-center">
                        <CalendarIcon className="h-5 w-5 text-muted-foreground" />
                        <span className="mt-1 text-sm font-medium">
                          {format(appointmentDate, "MMM d")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(appointmentDate, "h:mm a")}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <UserIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{appointment.patient.name}</span>
                          <StatusBadge status={appointment.status} isOverdue={isOverdue} />
                          {isToday(appointmentDate) && (
                            <Badge variant="secondary">Today</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          <strong>Reason:</strong> {appointment.reason}
                        </p>
                        {appointment.doctor && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Doctor:</strong> {appointment.doctor.name || "Unknown"}
                          </p>
                        )}
                        {appointment.notes && (
                          <p className="text-sm text-muted-foreground">
                            <strong>Notes:</strong> {appointment.notes}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          Duration: {appointment.duration} minutes • Patient:{" "}
                          {appointment.patient.phone || "N/A"}
                          {appointment.patient.email && ` • ${appointment.patient.email}`}
                        </p>
                      </div>

                      {/* Actions */}
                      <AppointmentActions
                        appointment={appointment}
                        patients={patients}
                        doctors={doctors}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Status Badge Component
function StatusBadge({
  status,
  isOverdue,
}: {
  status: string;
  isOverdue?: boolean;
}) {
  if (isOverdue) {
    return (
      <Badge variant="destructive" className="bg-red-100 text-red-800">
        Overdue
      </Badge>
    );
  }

  switch (status) {
    case "scheduled":
      return (
        <Badge variant="default" className="bg-blue-100 text-blue-800">
          Scheduled
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="default" className="bg-green-100 text-green-800">
          Completed
        </Badge>
      );
    case "cancelled":
      return (
        <Badge variant="default" className="bg-gray-100 text-gray-800">
          Cancelled
        </Badge>
      );
    default:
      return <Badge>{status}</Badge>;
  }
}
