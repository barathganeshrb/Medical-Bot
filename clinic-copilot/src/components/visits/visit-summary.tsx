"use client";

import { useState, useCallback, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, Save, Printer, Copy, Check } from "lucide-react";
import { toast } from "sonner";

import { updateVisitSummary } from "@/lib/actions/visits";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface VisitSummaryProps {
  visitId: string;
  symptoms: string;
  diagnosis: string;
  prescription: string;
  notes?: string;
  vitals?: {
    bp?: string;
    pulse?: string;
    temp?: string;
    weight?: string;
  };
  initialSummary?: string;
}

function renderMarkdown(text: string): ReactNode[] {
  return text.split("\n").map((line, i) => {
    let content: ReactNode = line;

    // Headings
    if (line.startsWith("### ")) {
      return (
        <h3 key={i} className="mt-4 mb-1 text-base font-semibold">
          {line.slice(4)}
        </h3>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h2 key={i} className="mt-4 mb-1 text-lg font-bold">
          {line.slice(3)}
        </h2>
      );
    }
    if (line.startsWith("# ")) {
      return (
        <h1 key={i} className="mt-4 mb-2 text-xl font-bold">
          {line.slice(2)}
        </h1>
      );
    }

    // Bold
    content = line.split(/(\*\*[^*]+\*\*)/).map((segment, j) => {
      if (segment.startsWith("**") && segment.endsWith("**")) {
        return (
          <strong key={j} className="font-semibold">
            {segment.slice(2, -2)}
          </strong>
        );
      }
      return segment;
    });

    // Bullet points
    if (line.startsWith("- ") || line.startsWith("* ")) {
      return (
        <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
          {line.slice(2).split(/(\*\*[^*]+\*\*)/).map((seg, j) =>
            seg.startsWith("**") && seg.endsWith("**") ? (
              <strong key={j} className="font-semibold">{seg.slice(2, -2)}</strong>
            ) : (
              seg
            )
          )}
        </li>
      );
    }

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      return (
        <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
          {line.replace(/^\d+\.\s/, "").split(/(\*\*[^*]+\*\*)/).map((seg, j) =>
            seg.startsWith("**") && seg.endsWith("**") ? (
              <strong key={j} className="font-semibold">{seg.slice(2, -2)}</strong>
            ) : (
              seg
            )
          )}
        </li>
      );
    }

    // Empty line
    if (line.trim() === "") {
      return <br key={i} />;
    }

    return (
      <p key={i} className="text-sm leading-relaxed">
        {content}
      </p>
    );
  });
}

export function VisitSummary({
  visitId,
  symptoms,
  diagnosis,
  prescription,
  notes,
  vitals,
  initialSummary,
}: VisitSummaryProps) {
  const [summary, setSummary] = useState(initialSummary ?? "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(!!initialSummary);

  const generateSummary = useCallback(async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms, diagnosis, prescription, notes, vitals }),
      });
      if (!res.ok) throw new Error("Failed to generate summary");
      const data = await res.json();
      setSummary(data.summary);
      setIsSaved(false);
      toast.success("AI summary generated");
    } catch {
      toast.error("Failed to generate AI summary");
    } finally {
      setIsGenerating(false);
    }
  }, [symptoms, diagnosis, prescription, notes, vitals]);

  const saveSummary = useCallback(async () => {
    setIsSaving(true);
    try {
      await updateVisitSummary(visitId, summary);
      setIsSaved(true);
      toast.success("Summary saved");
    } catch {
      toast.error("Failed to save summary");
    } finally {
      setIsSaving(false);
    }
  }, [visitId, summary]);

  const copySummary = useCallback(async () => {
    await navigator.clipboard.writeText(summary);
    setIsCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setIsCopied(false), 2000);
  }, [summary]);

  const hasVitals = vitals && Object.values(vitals).some((v) => v);

  return (
    <div className="space-y-4">
      {/* Visit Details Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Visit Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {hasVitals && (
            <div className="flex flex-wrap gap-2">
              {vitals.bp && <Badge variant="outline">BP: {vitals.bp}</Badge>}
              {vitals.pulse && <Badge variant="outline">Pulse: {vitals.pulse}</Badge>}
              {vitals.temp && <Badge variant="outline">Temp: {vitals.temp}</Badge>}
              {vitals.weight && <Badge variant="outline">Weight: {vitals.weight}</Badge>}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Symptoms</p>
              <p className="text-sm">{symptoms}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Diagnosis</p>
              <p className="text-sm">{diagnosis}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Prescription</p>
              <p className="text-sm">{prescription}</p>
            </div>
            {notes && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Notes</p>
                <p className="text-sm">{notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Summary Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-purple-500" />
            AI Summary
          </CardTitle>
          <div className="flex gap-2">
            {summary && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copySummary}
                >
                  {isCopied ? (
                    <Check className="mr-1.5 h-3.5 w-3.5" />
                  ) : (
                    <Copy className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {isCopied ? "Copied" : "Copy"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.print()}
                >
                  <Printer className="mr-1.5 h-3.5 w-3.5" />
                  Print
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={saveSummary}
                  disabled={isSaving || isSaved}
                >
                  {isSaving ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {isSaved ? "Saved" : "Save"}
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-4">
          {summary ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="prose prose-sm max-w-none dark:prose-invert"
            >
              {renderMarkdown(summary)}
            </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <Sparkles className="h-10 w-10 text-muted-foreground/40" />
              <div>
                <p className="font-medium">Generate AI Summary</p>
                <p className="text-sm text-muted-foreground">
                  Create a professional clinical summary from this visit&apos;s data.
                </p>
              </div>
              <Button onClick={generateSummary} disabled={isGenerating}>
                {isGenerating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isGenerating ? "Generating..." : "Generate Summary"}
              </Button>
            </div>
          )}
          {summary && (
            <div className="mt-4 flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={generateSummary}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-3.5 w-3.5" />
                )}
                Regenerate
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
