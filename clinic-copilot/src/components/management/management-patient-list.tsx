"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Users, Filter, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ManagementPatientCard } from "@/components/management/management-patient-card";
import { PatientForm } from "@/components/patients/patient-form";

type ManagementPatient = {
  id: string;
  patientUid: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
  email: string | null;
  address: string | null;
  medicalHistory: string | null;
  createdAt: Date;
  updatedAt: Date;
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

interface ManagementPatientListProps {
  patients: ManagementPatient[];
}

export function ManagementPatientList({ patients }: ManagementPatientListProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [activityFilter, setActivityFilter] = useState<string>("all");
  const [createOpen, setCreateOpen] = useState(false);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(q) ||
        p.phone.includes(search) ||
        (p.email && p.email.toLowerCase().includes(q)) ||
        p.patientUid.toLowerCase().includes(q);

      const matchesGender =
        genderFilter === "all" || p.gender === genderFilter;

      const matchesActivity = (() => {
        if (activityFilter === "all") return true;
        if (activityFilter === "active") return p._count.visits > 0;
        if (activityFilter === "new") return p._count.visits === 0;
        if (activityFilter === "upcoming") return p.appointments.length > 0;
        return true;
      })();

      return matchesSearch && matchesGender && matchesActivity;
    });
  }, [patients, search, genderFilter, activityFilter]);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {patients.length} patient{patients.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button size="sm" />}>
            <Plus className="size-4" />
            Register Patient
          </DialogTrigger>
          <PatientForm
            onSuccess={() => {
              setCreateOpen(false);
              router.refresh();
            }}
          />
        </Dialog>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, email, or patient ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select value={genderFilter} onValueChange={(v) => setGenderFilter(v ?? "all")}>
            <SelectTrigger className="w-[140px]">
              <Filter className="mr-2 size-4 text-muted-foreground" />
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Genders</SelectItem>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Select value={activityFilter} onValueChange={(v) => setActivityFilter(v ?? "all")}>
            <SelectTrigger className="w-[140px]">
              <Filter className="mr-2 size-4 text-muted-foreground" />
              <SelectValue placeholder="Activity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Patients</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="new">New Patients</SelectItem>
              <SelectItem value="upcoming">Has Appointments</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-12 text-center"
          >
            <Users className="size-10 text-muted-foreground/50" />
            <div>
              <p className="font-medium">No patients found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your search or filters.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filtered.map((patient, index) => (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
              >
                <ManagementPatientCard patient={patient} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
