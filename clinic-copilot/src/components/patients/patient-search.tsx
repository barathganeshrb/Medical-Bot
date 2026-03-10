"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Phone, User } from "lucide-react";
import { searchPatients } from "@/lib/actions/patients";
import {
  CommandDialog,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";

type Patient = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
};

interface PatientSearchProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function PatientSearch({ open: controlledOpen, onOpenChange }: PatientSearchProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Patient[]>([]);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled
    ? (v: boolean) => onOpenChange?.(v)
    : setInternalOpen;

  // Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  // Debounced search
  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    try {
      const data = await searchPatients(q);
      setResults(data);
    } catch {
      setResults([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => doSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, doSearch]);

  const handleSelect = (patientId: string) => {
    setOpen(false);
    setQuery("");
    router.push(`/patients/${patientId}`);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search Patients"
      description="Search patients by name, phone, or email"
    >
      <Command shouldFilter={false}>
        <CommandInput
          placeholder="Search patients..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {query.length < 2
              ? "Type at least 2 characters to search..."
              : "No patients found."}
          </CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading="Patients">
              {results.map((patient) => (
                <CommandItem
                  key={patient.id}
                  value={patient.id}
                  onSelect={() => handleSelect(patient.id)}
                >
                  <User className="size-4 text-muted-foreground" />
                  <span className="flex-1">{patient.name}</span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone className="size-3" />
                    {patient.phone}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
