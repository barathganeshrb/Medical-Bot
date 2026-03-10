"use client";

import { useRouter } from "next/navigation";
import { User, UserCircle, Eye, Pencil, Activity, CalendarClock, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";

type Patient = {
  id: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  _count: {
    visits: number;
    followUps: number;
    reports: number;
  };
};

interface PatientCardProps {
  patient: Patient;
}

export function PatientCard({ patient }: PatientCardProps) {
  const router = useRouter();
  const { can } = usePermissions();

  const GenderIcon = patient.gender === "Female" ? UserCircle : User;

  return (
    <Card
      className="group cursor-pointer transition-all duration-200 hover:shadow-md hover:ring-2 hover:ring-primary/20 hover:scale-[1.01]"
      onClick={() => router.push(`/patients/${patient.id}`)}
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
                {patient.age} yrs · {patient.gender}
              </p>
            </div>
          </div>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/patients/${patient.id}`);
              }}
            >
              <Eye className="size-3.5" />
            </Button>
            {/* Hide edit button for management users (staff) */}
            {can("patients:update") && (
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/patients/${patient.id}?edit=true`);
                }}
              >
                <Pencil className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-3 text-sm text-muted-foreground">{patient.phone}</p>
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
