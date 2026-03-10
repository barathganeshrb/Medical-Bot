import { openai } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/actions/auth";

export const dynamic = "force-dynamic";

type PatientIntent =
  | "next_appointment"
  | "pending_reports"
  | "prescriptions"
  | "followups"
  | "medical_history"
  | "general";

function detectPatientIntent(message: string): PatientIntent {
  const lower = message.toLowerCase();

  if (/(?:next|upcoming|when|schedule).*(?:appointment|visit|consultation)|(?:appointment|visit).*(?:next|upcoming|when|schedule)/i.test(lower)) {
    return "next_appointment";
  }
  if (/(?:report|lab|test).*(?:pending|result|status|ready)|(?:pending|result|status).*(?:report|lab|test)/i.test(lower)) {
    return "pending_reports";
  }
  if (/(?:medicine|medication|prescription|drug|tablet|pill|rx)|what.*(?:prescribed|taking)/i.test(lower)) {
    return "prescriptions";
  }
  if (/(?:follow.?up|followup|check.?up).*(?:when|next|upcoming|scheduled)|(?:when|next).*(?:follow.?up|check.?up)/i.test(lower)) {
    return "followups";
  }
  if (/(?:history|past|previous|all).*(?:visit|diagnosis|treatment|condition)|(?:medical|health)\s*(?:history|record)/i.test(lower)) {
    return "medical_history";
  }

  return "general";
}

async function fetchPatientContext(intent: PatientIntent, patientId: string): Promise<string> {
  const now = new Date();

  switch (intent) {
    case "next_appointment": {
      const [upcomingAppointments, upcomingFollowUps, recentVisit] = await Promise.all([
        prisma.appointment.findMany({
          where: { patientId, dateTime: { gte: now }, status: { not: "cancelled" } },
          orderBy: { dateTime: "asc" },
          take: 5,
        }),
        prisma.followUp.findMany({
          where: { patientId, scheduledDate: { gte: now }, status: "scheduled" },
          orderBy: { scheduledDate: "asc" },
          take: 5,
        }),
        prisma.visit.findFirst({
          where: { patientId },
          orderBy: { visitDate: "desc" },
        }),
      ]);
      let context = "**Upcoming Appointments:**\n";
      context += upcomingAppointments.map((a) => `- ${a.dateTime.toLocaleDateString()} at ${a.dateTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}: ${a.reason} (${a.status})`).join("\n") || "No upcoming appointments scheduled.";
      context += "\n\n**Upcoming Follow-ups:**\n";
      context += upcomingFollowUps.map((f) => `- ${f.scheduledDate.toLocaleDateString()}: ${f.reason}`).join("\n") || "No follow-ups scheduled.";
      if (recentVisit) {
        context += `\n\n**Last Visit:** ${recentVisit.visitDate.toLocaleDateString()} — ${recentVisit.diagnosis}`;
      }
      return context;
    }

    case "pending_reports": {
      const [pendingReports, recentResults] = await Promise.all([
        prisma.report.findMany({
          where: { patientId, status: { in: ["pending", "ordered"] } },
          orderBy: { expectedDate: "asc" },
          take: 10,
        }),
        prisma.report.findMany({
          where: { patientId, status: { in: ["completed", "reviewed"] } },
          orderBy: { receivedDate: "desc" },
          take: 5,
        }),
      ]);
      let context = `**Pending Reports (${pendingReports.length}):**\n`;
      context += pendingReports.map((r) => `- ${r.testName}${r.labName ? ` (${r.labName})` : ""} — expected by ${r.expectedDate.toLocaleDateString()}${r.priority === "urgent" ? " ⚠️ URGENT" : ""}`).join("\n") || "No pending reports.";
      context += `\n\n**Recent Results (${recentResults.length}):**\n`;
      context += recentResults.map((r) => `- ${r.testName}: ${r.status}${r.isAbnormal ? " ⚠️ Abnormal — discuss with your doctor" : " ✅ Normal"}`).join("\n") || "No recent results.";
      return context;
    }

    case "prescriptions": {
      const visits = await prisma.visit.findMany({
        where: { patientId },
        orderBy: { visitDate: "desc" },
        take: 10,
        select: { visitDate: true, diagnosis: true, prescription: true },
      });
      let context = "**Your Prescriptions:**\n";
      context += visits
        .filter((v) => v.prescription && v.prescription.trim() !== "")
        .map((v) => `- **${v.visitDate.toLocaleDateString()}** (for ${v.diagnosis}):\n  ${v.prescription}`)
        .join("\n") || "No prescriptions found in records.";
      return context;
    }

    case "followups": {
      const [upcoming, overdue, completed] = await Promise.all([
        prisma.followUp.findMany({
          where: { patientId, status: "scheduled", scheduledDate: { gte: now } },
          orderBy: { scheduledDate: "asc" },
          take: 10,
        }),
        prisma.followUp.findMany({
          where: { patientId, status: "overdue" },
          orderBy: { scheduledDate: "asc" },
          take: 5,
        }),
        prisma.followUp.findMany({
          where: { patientId, status: "completed" },
          orderBy: { scheduledDate: "desc" },
          take: 5,
        }),
      ]);
      let context = `**Upcoming Follow-ups (${upcoming.length}):**\n`;
      context += upcoming.map((f) => `- ${f.scheduledDate.toLocaleDateString()}: ${f.reason}`).join("\n") || "None scheduled.";
      if (overdue.length > 0) {
        context += `\n\n**⚠️ Overdue Follow-ups (${overdue.length}):**\n`;
        context += overdue.map((f) => `- ${f.scheduledDate.toLocaleDateString()}: ${f.reason} — please contact the clinic`).join("\n");
      }
      context += `\n\n**Recent Completed Follow-ups:**\n`;
      context += completed.map((f) => `- ${f.scheduledDate.toLocaleDateString()}: ${f.reason} ✅`).join("\n") || "None.";
      return context;
    }

    case "medical_history": {
      const [patient, allVisits] = await Promise.all([
        prisma.patient.findUnique({ where: { id: patientId } }),
        prisma.visit.findMany({
          where: { patientId },
          orderBy: { visitDate: "desc" },
          take: 20,
        }),
      ]);
      let context = `**Medical History:**\n${patient?.medicalHistory || "No medical history recorded."}\n\n`;
      context += `**All Visits (${allVisits.length}):**\n`;
      context += allVisits.map((v) => `- **${v.visitDate.toLocaleDateString()}**: ${v.diagnosis}\n  Symptoms: ${v.symptoms}\n  Prescription: ${v.prescription}${v.notes ? `\n  Notes: ${v.notes}` : ""}`).join("\n") || "No visits recorded.";
      return context;
    }

    default:
      return "";
  }
}

/** Return pre-computed text as a UIMessageStream response (no OpenAI call). */
function directResponse(text: string): Response {
  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const partId = crypto.randomUUID();
      writer.write({ type: "text-start", id: partId });
      writer.write({ type: "text-delta", delta: text, id: partId });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "patient" || !user.patientId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { messages } = await req.json();
    const patientId = user.patientId;

    // Convert UIMessages to ModelMessages
    const modelMessages = await convertToModelMessages(messages);

    // Detect intent from latest user message
    const lastUserMessage = [...modelMessages].reverse().find((m) => m.role === "user");
    const userText = typeof lastUserMessage?.content === "string"
      ? lastUserMessage.content
      : Array.isArray(lastUserMessage?.content)
        ? lastUserMessage.content.filter((p): p is { type: "text"; text: string } => p.type === "text").map((p) => p.text).join("")
        : "";
    const intent = detectPatientIntent(userText);
    const intentContext = await fetchPatientContext(intent, patientId);

    // For data intents, return the DB result directly (no OpenAI needed)
    if (intent !== "general" && intentContext) {
      return directResponse(intentContext);
    }

    // For general/ambiguous questions, use OpenAI
    const [patient, visitCount, pendingFollowUps, pendingReports] = await Promise.all([
      prisma.patient.findUnique({ where: { id: patientId } }),
      prisma.visit.count({ where: { patientId } }),
      prisma.followUp.count({ where: { patientId, status: { in: ["scheduled", "overdue"] } } }),
      prisma.report.count({ where: { patientId, status: "pending" } }),
    ]);

    const systemPrompt = `You are a friendly AI health assistant for the Clinic Copilot patient portal. You help patients understand their health records in simple, non-medical language.

Patient: ${patient?.name || user.name || "Patient"}
Age: ${patient?.age || "Unknown"}
Medical History: ${patient?.medicalHistory || "None recorded"}

Quick Summary:
- Total visits: ${visitCount}
- Pending follow-ups: ${pendingFollowUps}
- Pending reports: ${pendingReports}

${intentContext ? `Relevant Data:\n${intentContext}\n` : ""}
Guidelines:
- Explain medical terms in simple, easy-to-understand language
- Be empathetic and reassuring
- Never provide diagnoses or medical advice — always suggest consulting the doctor
- You can help explain what prescriptions are for, what lab tests mean, and when follow-ups are due
- If asked about something not in the records, say you don't have that information
- Use markdown formatting for clear responses
- Format dates in a friendly readable way (e.g., "March 15, 2026")`;

    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Patient AI Chat error:", error);
    return new Response(JSON.stringify({ error: "Failed to process chat" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
