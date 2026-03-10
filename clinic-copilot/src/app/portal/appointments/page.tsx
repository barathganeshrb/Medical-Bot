import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth";
import { getAppointments } from "@/lib/actions/appointments";
import { prisma } from "@/lib/prisma";
import { AppointmentBookingForm } from "@/components/appointments/appointment-booking-form";
import { AppointmentsList } from "@/components/appointments/appointments-list";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "patient" || !user.patientId) {
    redirect("/login");
  }

  const patientId = user.patientId;

  // Fetch doctors available for appointments
  const doctors = await prisma.user.findMany({
    where: {
      role: { in: ["doctor", "admin"] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  // Fetch all patient's appointments
  const allAppointments = await getAppointments({
    patientId,
  });

  // Separate upcoming and past appointments
  const now = new Date();
  const upcomingAppointments = allAppointments.filter(
    (apt) =>
      new Date(apt.dateTime) >= now && apt.status === "scheduled"
  );

  const pastAppointments = allAppointments.filter(
    (apt) =>
      new Date(apt.dateTime) < now || apt.status !== "scheduled"
  );

  return (
    <div className="container mx-auto py-6 px-4 max-w-7xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-2">
            Book and manage your appointments with healthcare providers
          </p>
        </div>

        <Tabs defaultValue="book" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="book">Book Appointment</TabsTrigger>
            <TabsTrigger value="upcoming">
              Upcoming ({upcomingAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="past">Past ({pastAppointments.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="book" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Book New Appointment</CardTitle>
                <CardDescription>
                  Select a doctor, date, and time for your appointment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AppointmentBookingForm
                  patientId={patientId}
                  doctors={doctors}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Appointments</CardTitle>
                <CardDescription>
                  Your scheduled appointments that haven&apos;t occurred yet
                </CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No upcoming appointments scheduled
                  </p>
                ) : (
                  <AppointmentsList
                    appointments={upcomingAppointments}
                    showCancel={true}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Past Appointments</CardTitle>
                <CardDescription>
                  Your appointment history and completed visits
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pastAppointments.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No past appointments
                  </p>
                ) : (
                  <AppointmentsList
                    appointments={pastAppointments}
                    showCancel={false}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
