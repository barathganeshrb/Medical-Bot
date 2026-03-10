"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, UserPlus, Users, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PatientCard } from "@/components/patients/patient-card";
import { PatientForm } from "@/components/patients/patient-form";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { usePermissions } from "@/hooks/use-permissions";

type Patient = {
  id: string;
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
  };
};

interface PatientListProps {
  patients: Patient[];
}

export function PatientList({ patients }: PatientListProps) {
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const { can } = usePermissions();

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.phone.includes(search) ||
        (p.email && p.email.toLowerCase().includes(search.toLowerCase()));

      const matchesGender =
        genderFilter === "all" || p.gender === genderFilter;

      return matchesSearch && matchesGender;
    });
  }, [patients, search, genderFilter]);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">
            {patients.length} total patient{patients.length !== 1 ? "s" : ""}
          </p>
        </div>
        {/* Only show Add Patient button if user has permission to create patients */}
        {can("patients:create") && (
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger
              render={<Button />}
            >
              <UserPlus className="size-4" />
              Add Patient
            </DialogTrigger>
            <PatientForm onSuccess={() => setFormOpen(false)} />
          </Dialog>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={genderFilter} onValueChange={(v) => setGenderFilter(v ?? "all")}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="size-4 text-muted-foreground" />
            <SelectValue placeholder="Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genders</SelectItem>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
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
                {search || genderFilter !== "all"
                  ? "Try adjusting your search or filters."
                  : "Get started by adding your first patient."}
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
                <PatientCard patient={patient} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
