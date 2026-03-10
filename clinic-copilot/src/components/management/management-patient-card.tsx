"use client";

import { useRouter } from "next/navigation";
import { User, UserCircle, Pencil, HeartPulse, Activity, CalendarClock, FileText, Calendar, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow, format, isToday } from "date-fns";

type ManagementPatient = {
  id: string;
  patientUid: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  _count: {
    visits: number;
    followUps: number;
    reports: number;
    appointments: number;
  };
  visits: Array<{
    visitDate: Date;
  }>;
  appointments: Array<{
    dateTime: Date;
    reason: string;
  }>;
};

interface ManagementPatientCardProps {
  patient: ManagementPatient;
}

export function ManagementPatientCard({ patient }: ManagementPatientCardProps) {
  const router = useRouter();
  const GenderIcon = patient.gender === "Female" ? UserCircle : User;

  const lastVisit = patient.visits[0];
  const upcomingAppointment = patient.appointments[0];

  return (
    <Card
      className="group relative cursor-pointer transition-all duration-200 hover:shadow-md hover:ring-2 hover:ring-primary/20 hover:scale-[1.01]"
      onClick={() => router.push(`/management/patients/${patient.id}`)}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary/10">
              <GenderIcon className="size-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{patient.name}</CardTitle>
              <p className="text-xs text-muted-foreground">
                {patient.patientUid} · {patient.age} yrs · {patient.gender}
              </p>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/management/patients/${patient.id}?edit=true`);
              }}
              title="Edit"
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/management/patients/${patient.id}/vitals`);
              }}
              title="Record Vitals"
            >
              <HeartPulse className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{patient.phone}</p>
        
        {/* Last Visit & Upcoming Appointment */}
        <div className="space-y-2 text-xs">
          {lastVisit && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="size-3.5" />
              <span>
                Last visit: {formatDistanceToNow(new Date(lastVisit.visitDate), { addSuffix: true })}
              </span>
            </div>
          )}
          {upcomingAppointment && (
            <div className="flex items-center gap-2">
              <Calendar className="size-3.5 text-blue-500" />
              <span className={isToday(new Date(upcomingAppointment.dateTime)) ? "font-medium text-blue-600" : "text-muted-foreground"}>
                {isToday(new Date(upcomingAppointment.dateTime)) 
                  ? `Today at ${format(new Date(upcomingAppointment.dateTime), "h:mm a")}`
                  : `${format(new Date(upcomingAppointment.dateTime), "MMM d, h:mm a")}`
                }
              </span>
            </div>
          )}
          {!lastVisit && !upcomingAppointment && (
            <p className="text-muted-foreground/50">No recent activity</p>
          )}
        </div>

        {/* Stats Badges */}
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="gap-1">
            <Activity className="size-3" />
            {patient._count.visits} visit{patient._count.visits !== 1 ? "s" : ""}
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <CalendarClock className="size-3" />
            {patient._count.followUps} follow-up{patient._count.followUps !== 1 ? "s" : ""}
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <FileText className="size-3" />
            {patient._count.reports} report{patient._count.reports !== 1 ? "s" : ""}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
