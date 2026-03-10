import { openai } from "@ai-sdk/openai";
import { streamText, convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuthWithPermission } from "@/lib/api-auth";

export const dynamic = "force-dynamic";

type Intent =
  | "patient_lookup"
  | "appointments_today"
  | "reports_overdue"
  | "followups_due"
  | "visits_summary"
  | "clinic_stats"
  | "vitals_today"
  | "vitals_high_bp"
  | "general";

function detectIntent(message: string): { intent: Intent; searchTerm?: string } {
  const lower = message.toLowerCase();

  // Patient lookup — detect name references
  const namePatterns = [
    /(?:about|for|of|find|search|show|look up|details? (?:of|for|about))\s+(?:patient\s+)?([a-z]+(?:\s+[a-z]+)?)/i,
    /(?:patient)\s+([a-z]+(?:\s+[a-z]+)?)/i,
    /(?:who is|tell me about)\s+([a-z]+(?:\s+[a-z]+)?)/i,
  ];
  for (const pattern of namePatterns) {
    const match = message.match(pattern);
    if (match?.[1] && match[1].length > 2) {
      const term = match[1].trim();
      const skipWords = ["patient", "report", "visit", "follow", "today", "week", "overdue", "pending", "clinic", "summary"];
      if (!skipWords.includes(term.toLowerCase())) {
        return { intent: "patient_lookup", searchTerm: term };
      }
    }
  }

  if (/(?:today'?s?\s*patient|patient.*today|appointment.*today|today'?s?\s*appointment|who.*(?:visit|came|come).*today)/i.test(lower)) {
    return { intent: "appointments_today" };
  }

  if (/(?:overdue|pending|missing|late)\s*(?:report|lab|test)|(?:report|lab|test).*(?:overdue|pending|late)/i.test(lower)) {
    return { intent: "reports_overdue" };
  }

  if (/(?:follow.?up|followup).*(?:due|scheduled|pending|this week|upcoming)|(?:due|scheduled|upcoming).*follow.?up/i.test(lower)) {
    return { intent: "followups_due" };
  }

  if (/(?:visit|consultation).*(?:this week|today|recent|last|summary)|(?:recent|this week).*visit|how many.*visit/i.test(lower)) {
    return { intent: "visits_summary" };
  }

  if (/(?:clinic|dashboard)\s*(?:summary|stat|overview|status)|how many\s*patient|total\s*patient/i.test(lower)) {
    return { intent: "clinic_stats" };
  }

  // Vitals today
  if (/(?:vital|vitals).*(?:today|recorded)|(?:today'?s?\s*vital)|(?:who.*(?:check.?in|vital).*today)/i.test(lower)) {
    return { intent: "vitals_today" };
  }

  // High BP / abnormal vitals
  if (/(?:high|elevated|abnormal)\s*(?:blood\s*pressure|bp|vital)|(?:blood\s*pressure|bp).*(?:high|elevated)/i.test(lower)) {
    return { intent: "vitals_high_bp" };
  }

  return { intent: "general" };
}

async function fetchContextForIntent(intent: Intent, searchTerm?: string): Promise<string> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfDay);
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

  switch (intent) {
    case "patient_lookup": {
      if (!searchTerm) return "No patient name provided.";
      const patients = await prisma.patient.findMany({
        where: { name: { contains: searchTerm, mode: "insensitive" } },
        include: {
          visits: { orderBy: { visitDate: "desc" }, take: 5 },
          followUps: { where: { status: { in: ["scheduled", "overdue"] } }, orderBy: { scheduledDate: "asc" }, take: 5 },
          reports: { orderBy: { expectedDate: "desc" }, take: 5 },
          visitVitals: { orderBy: { visitDate: "desc" }, take: 3, include: { recorder: { select: { name: true } } } },
        },
        take: 5,
      });
      if (patients.length === 0) return `No patients found matching "${searchTerm}".`;
      return patients.map((p) => {
        const visits = p.visits.map((v) => `  - ${v.visitDate.toLocaleDateString()}: ${v.diagnosis} | Rx: ${v.prescription}`).join("\n");
        const fups = p.followUps.map((f) => `  - ${f.scheduledDate.toLocaleDateString()}: ${f.reason} (${f.status})`).join("\n");
        const reps = p.reports.map((r) => `  - ${r.testName}: ${r.status}${r.isAbnormal ? " [ABNORMAL]" : ""}`).join("\n");
        const vitals = p.visitVitals?.map((v: any) => {
          const parts = [];
          if (v.bloodPressure) parts.push(`BP: ${v.bloodPressure}`);
          if (v.heartRate) parts.push(`HR: ${v.heartRate}`);
          if (v.temperature) parts.push(`Temp: ${Number(v.temperature).toFixed(1)}°F`);
          return `  - ${new Date(v.visitDate).toLocaleDateString()}: ${parts.join(", ")}`;
        }).join("\n") || "  None";
        return `**${p.name}** (Age: ${p.age}, ${p.gender}, Phone: ${p.phone})\nMedical History: ${p.medicalHistory || "None"}\nRecent Visits:\n${visits || "  None"}\nRecent Vitals:\n${vitals}\nPending Follow-ups:\n${fups || "  None"}\nReports:\n${reps || "  None"}`;
      }).join("\n\n");
    }

    case "appointments_today": {
      const todayVisits = await prisma.visit.findMany({
        where: { visitDate: { gte: startOfDay, lt: endOfDay } },
        include: { patient: true },
        orderBy: { visitDate: "asc" },
      });
      const todayAppointments = await prisma.appointment.findMany({
        where: { dateTime: { gte: startOfDay, lt: endOfDay } },
        include: { patient: true },
        orderBy: { dateTime: "asc" },
      });
      let context = `**Today's Visits (${todayVisits.length}):**\n`;
      context += todayVisits.map((v) => `- ${v.patient.name}: ${v.diagnosis} (${v.visitDate.toLocaleTimeString()})`).join("\n") || "None";
      context += `\n\n**Today's Appointments (${todayAppointments.length}):**\n`;
      context += todayAppointments.map((a) => `- ${a.patient.name}: ${a.reason} at ${a.dateTime.toLocaleTimeString()} (${a.status})`).join("\n") || "None";
      return context;
    }

    case "reports_overdue": {
      const overdueReports = await prisma.report.findMany({
        where: { status: "pending", expectedDate: { lt: now } },
        include: { patient: true },
        orderBy: { expectedDate: "asc" },
        take: 20,
      });
      const pendingReports = await prisma.report.findMany({
        where: { status: "pending", expectedDate: { gte: now } },
        include: { patient: true },
        orderBy: { expectedDate: "asc" },
        take: 10,
      });
      let context = `**Overdue Reports (${overdueReports.length}):**\n`;
      context += overdueReports.map((r) => `- ${r.patient.name}: ${r.testName}${r.labName ? ` (${r.labName})` : ""} — expected ${r.expectedDate.toLocaleDateString()}${r.priority === "urgent" ? " [URGENT]" : ""}`).join("\n") || "None";
      context += `\n\n**Upcoming Pending Reports (${pendingReports.length}):**\n`;
      context += pendingReports.map((r) => `- ${r.patient.name}: ${r.testName} — expected ${r.expectedDate.toLocaleDateString()}`).join("\n") || "None";
      return context;
    }

    case "followups_due": {
      const endOfWeek = new Date(startOfWeek.getTime() + 7 * 24 * 60 * 60 * 1000);
      const overdueFollowUps = await prisma.followUp.findMany({
        where: { status: "overdue" },
        include: { patient: true },
        orderBy: { scheduledDate: "asc" },
        take: 15,
      });
      const thisWeekFollowUps = await prisma.followUp.findMany({
        where: { status: "scheduled", scheduledDate: { gte: startOfDay, lte: endOfWeek } },
        include: { patient: true },
        orderBy: { scheduledDate: "asc" },
        take: 15,
      });
      let context = `**Overdue Follow-ups (${overdueFollowUps.length}):**\n`;
      context += overdueFollowUps.map((f) => `- ${f.patient.name}: ${f.reason} — was due ${f.scheduledDate.toLocaleDateString()}`).join("\n") || "None";
      context += `\n\n**This Week's Follow-ups (${thisWeekFollowUps.length}):**\n`;
      context += thisWeekFollowUps.map((f) => `- ${f.patient.name}: ${f.reason} — ${f.scheduledDate.toLocaleDateString()}`).join("\n") || "None";
      return context;
    }

    case "visits_summary": {
      const [todayCount, weekCount, recentVisits] = await Promise.all([
        prisma.visit.count({ where: { visitDate: { gte: startOfDay, lt: endOfDay } } }),
        prisma.visit.count({ where: { visitDate: { gte: startOfWeek } } }),
        prisma.visit.findMany({
          include: { patient: true },
          orderBy: { visitDate: "desc" },
          take: 10,
        }),
      ]);
      let context = `**Visit Summary:**\n- Today: ${todayCount} visits\n- This week: ${weekCount} visits\n\n**Recent Visits:**\n`;
      context += recentVisits.map((v) => `- ${v.patient.name} on ${v.visitDate.toLocaleDateString()}: ${v.diagnosis} | Rx: ${v.prescription}`).join("\n");
      return context;
    }

    case "clinic_stats": {
      const [totalPatients, totalVisits, weekVisits, pendingFollowUps, overdueFollowUps, pendingReports, overdueReports] = await Promise.all([
        prisma.patient.count(),
        prisma.visit.count(),
        prisma.visit.count({ where: { visitDate: { gte: startOfWeek } } }),
        prisma.followUp.count({ where: { status: "scheduled" } }),
        prisma.followUp.count({ where: { status: "overdue" } }),
        prisma.report.count({ where: { status: "pending" } }),
        prisma.report.count({ where: { status: "pending", expectedDate: { lt: now } } }),
      ]);
      const todayVitalsCount = await prisma.visitVitals.count({ where: { visitDate: { gte: startOfDay, lt: endOfDay } } });
      return `**Clinic Dashboard:**\n- Total patients: ${totalPatients}\n- Total visits: ${totalVisits}\n- Visits this week: ${weekVisits}\n- Pending follow-ups: ${pendingFollowUps}\n- Overdue follow-ups: ${overdueFollowUps}\n- Pending reports: ${pendingReports}\n- Overdue reports: ${overdueReports}\n- Vitals recorded today: ${todayVitalsCount}`;
    }

    case "vitals_today": {
      const todayVitals = await prisma.visitVitals.findMany({
        where: { visitDate: { gte: startOfDay, lt: endOfDay } },
        include: { patient: true, recorder: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      });
      
      if (todayVitals.length === 0) return "No vitals have been recorded today.";
      
      let context = `**Today's Recorded Vitals (${todayVitals.length} patients):**\n`;
      context += todayVitals.map((v) => {
        const parts = [];
        if (v.bloodPressure) parts.push(`BP: ${v.bloodPressure}`);
        if (v.heartRate) parts.push(`HR: ${v.heartRate}`);
        if (v.temperature) parts.push(`Temp: ${Number(v.temperature).toFixed(1)}°F`);
        if (v.spo2 != null) parts.push(`SpO2: ${v.spo2}%`);
        if (v.weight) parts.push(`Weight: ${Number(v.weight).toFixed(1)}kg`);
        return `- **${v.patient.name}**: ${parts.join(", ")}${v.symptoms ? ` | Symptoms: ${v.symptoms}` : ""}`;
      }).join("\n");
      
      // Also check who hasn't had vitals
      const todayAppointments = await prisma.appointment.findMany({
        where: { dateTime: { gte: startOfDay, lt: endOfDay }, status: "scheduled" },
        include: { patient: true },
      });
      const vitalPatientIds = new Set(todayVitals.map(v => v.patientId));
      const noVitals = todayAppointments.filter(a => !vitalPatientIds.has(a.patientId));
      if (noVitals.length > 0) {
        context += `\n\n**Patients with appointments but NO vitals recorded (${noVitals.length}):**\n`;
        context += noVitals.map(a => `- ${a.patient.name} (${a.reason})`).join("\n");
      }
      
      return context;
    }

    case "vitals_high_bp": {
      const todayVitals = await prisma.visitVitals.findMany({
        where: { 
          visitDate: { gte: startOfDay, lt: endOfDay },
          bloodPressure: { not: null },
        },
        include: { patient: true },
        orderBy: { createdAt: "desc" },
      });
      
      // Filter for high BP (systolic >= 140 or diastolic >= 90)
      const highBP = todayVitals.filter(v => {
        if (!v.bloodPressure) return false;
        const [systolic, diastolic] = v.bloodPressure.split("/").map(Number);
        return systolic >= 140 || diastolic >= 90;
      });
      
      if (highBP.length === 0) return "No patients with high blood pressure recorded today.";
      
      let context = `**Patients with High Blood Pressure Today (${highBP.length}):**\n`;
      context += highBP.map(v => {
        const parts = [`BP: ${v.bloodPressure}`];
        if (v.heartRate) parts.push(`HR: ${v.heartRate}`);
        if (v.symptoms) parts.push(`Symptoms: ${v.symptoms}`);
        return `- ⚠️ **${v.patient.name}**: ${parts.join(", ")}`;
      }).join("\n");
      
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
    await requireAuthWithPermission("ai:use");

    const { messages } = await req.json();

    // Convert UIMessages (parts-based) to ModelMessages (content-based)
    const modelMessages = await convertToModelMessages(messages);

    // Get the last user message for intent detection
    const lastUserMessage = [...modelMessages].reverse().find((m) => m.role === "user");
    const userText = typeof lastUserMessage?.content === "string"
      ? lastUserMessage.content
      : Array.isArray(lastUserMessage?.content)
        ? lastUserMessage.content.filter((p): p is { type: "text"; text: string } => p.type === "text").map((p) => p.text).join("")
        : "";

    const { intent, searchTerm } = detectIntent(userText);
    const intentContext = await fetchContextForIntent(intent, searchTerm);

    // For data intents, return the DB result directly (no OpenAI needed)
    if (intent !== "general" && intentContext) {
      // Fetch base stats to enrich the response
      const [patientCount, pendingFollowUps, pendingReports] = await Promise.all([
        prisma.patient.count(),
        prisma.followUp.count({ where: { status: { in: ["scheduled", "overdue"] } } }),
        prisma.report.count({ where: { status: "pending" } }),
      ]);

      const statsLine = `📊 *Quick Stats — ${patientCount} patients, ${pendingFollowUps} pending follow-ups, ${pendingReports} pending reports*`;
      return directResponse(`${intentContext}\n\n---\n${statsLine}`);
    }

    // For general/ambiguous questions, use OpenAI
    const [patientCount, pendingFollowUps, pendingReports] = await Promise.all([
      prisma.patient.count(),
      prisma.followUp.count({ where: { status: { in: ["scheduled", "overdue"] } } }),
      prisma.report.count({ where: { status: "pending" } }),
    ]);

    const systemPrompt = `You are a helpful clinical assistant AI for a small clinic called Clinic Copilot. You help doctors and staff manage patients, visits, follow-ups, and reports.

Quick Stats:
- Total patients: ${patientCount}
- Pending follow-ups: ${pendingFollowUps}
- Pending reports: ${pendingReports}

${intentContext ? `Relevant Data for Current Query:\n${intentContext}\n` : ""}
Guidelines:
- Respond concisely and helpfully using markdown formatting
- When presenting lists, use bullet points or tables
- If data is available above, use it to answer the question directly
- If you cannot find specific information, say so and suggest where to look in the app
- For clinical questions, always recommend professional medical judgment
- Format dates in a readable way`;

    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    // Return auth error responses directly
    if (error instanceof Response) return error;
    console.error("AI Chat error:", error);
    return new Response(JSON.stringify({ error: "Failed to process chat" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
