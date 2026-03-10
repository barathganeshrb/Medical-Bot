"use client";

import { useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Calendar,
  Stethoscope,
  Sparkles,
  Activity,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { VisitSummary } from "@/components/visits/visit-summary";

interface Visit {
  id: string;
  symptoms: string;
  diagnosis: string;
  prescription: string;
  notes?: string | null;
  vitals?: {
    bp?: string;
    pulse?: string;
    temp?: string;
    weight?: string;
  } | null;
  visitDate: string | Date;
  aiSummary?: string | null;
}

interface VisitHistoryProps {
  visits: Visit[];
}

function VitalsPreview({ vitals }: { vitals: Visit["vitals"] }) {
  if (!vitals) return null;
  const entries = Object.entries(vitals).filter(([, v]) => v);
  if (entries.length === 0) return null;

  const labels: Record<string, string> = {
    bp: "BP",
    pulse: "Pulse",
    temp: "Temp",
    weight: "Wt",
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([key, value]) => (
        <Badge key={key} variant="secondary" className="text-xs">
          {labels[key] || key}: {value}
        </Badge>
      ))}
    </div>
  );
}

function VisitCard({ visit }: { visit: Visit }) {
  const [expanded, setExpanded] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const date =
    typeof visit.visitDate === "string"
      ? new Date(visit.visitDate)
      : visit.visitDate;

  return (
    <>
      <Card className="overflow-hidden">
        <button
          type="button"
          className="w-full text-left"
          onClick={() => setExpanded((prev) => !prev)}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(date, "PPP")}
                  {visit.aiSummary && (
                    <Badge variant="secondary" className="text-xs">
                      <Sparkles className="mr-1 h-3 w-3" />
                      AI Summary
                    </Badge>
                  )}
                </div>
                <p className="font-medium">{visit.diagnosis}</p>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                  {visit.symptoms}
                </p>
                <VitalsPreview vitals={visit.vitals} />
              </div>
              <div className="flex-shrink-0 pt-1">
                {expanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardContent>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <Separator />
              <CardContent className="space-y-3 p-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      <Stethoscope className="mr-1 inline h-3 w-3" />
                      Symptoms
                    </p>
                    <p className="mt-0.5 text-sm">{visit.symptoms}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Diagnosis
                    </p>
                    <p className="mt-0.5 text-sm">{visit.diagnosis}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Prescription
                    </p>
                    <p className="mt-0.5 text-sm">{visit.prescription}</p>
                  </div>
                  {visit.notes && (
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">
                        Notes
                      </p>
                      <p className="mt-0.5 text-sm">{visit.notes}</p>
                    </div>
                  )}
                </div>

                {visit.vitals && (
                  <div>
                    <p className="mb-1 text-xs font-medium text-muted-foreground">
                      <Activity className="mr-1 inline h-3 w-3" />
                      Vitals
                    </p>
                    <div className="flex flex-wrap gap-3 text-sm">
                      {visit.vitals.bp && <span>BP: {visit.vitals.bp}</span>}
                      {visit.vitals.pulse && (
                        <span>Pulse: {visit.vitals.pulse}</span>
                      )}
                      {visit.vitals.temp && (
                        <span>Temp: {visit.vitals.temp}</span>
                      )}
                      {visit.vitals.weight && (
                        <span>Weight: {visit.vitals.weight}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSummaryOpen(true);
                    }}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    {visit.aiSummary ? "View Summary" : "Generate Summary"}
                  </Button>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <Dialog open={summaryOpen} onOpenChange={setSummaryOpen}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Visit Summary — {format(date, "PPP")}
            </DialogTitle>
          </DialogHeader>
          <VisitSummary
            visitId={visit.id}
            symptoms={visit.symptoms}
            diagnosis={visit.diagnosis}
            prescription={visit.prescription}
            notes={visit.notes ?? undefined}
            vitals={visit.vitals ?? undefined}
            initialSummary={visit.aiSummary ?? undefined}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export function VisitHistory({ visits }: VisitHistoryProps) {
  if (visits.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-12 text-center">
        <Stethoscope className="h-10 w-10 text-muted-foreground/40" />
        <p className="font-medium">No visits recorded</p>
        <p className="text-sm text-muted-foreground">
          Visit history will appear here after the first consultation.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {visits.map((visit, index) => (
        <motion.div
          key={visit.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <VisitCard visit={visit} />
        </motion.div>
      ))}
    </div>
  );
}
