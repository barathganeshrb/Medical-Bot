import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { requireAuthWithPermission } from "@/lib/api-auth";

export async function POST(req: NextRequest) {
  try {
    await requireAuthWithPermission("ai:use");
    
    const { diagnosis, symptoms, patientAge, medicalHistory } = await req.json();

    const prompt = `You are a medical scheduling assistant. Based on the following patient information, suggest an appropriate follow-up date and reasoning.

Diagnosis: ${diagnosis}
Symptoms: ${symptoms}
Patient Age: ${patientAge || "Unknown"}
Medical History: ${medicalHistory || "None provided"}

Respond in JSON format only:
{
  "suggestedDays": <number of days from now>,
  "urgency": "routine" | "soon" | "urgent",
  "reasoning": "<brief explanation>",
  "reminderNote": "<what to check at follow-up>"
}`;

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
    });

    const suggestion = JSON.parse(text);
    return NextResponse.json(suggestion);
  } catch (error) {
    console.error("AI Follow-up suggestion error:", error);
    return NextResponse.json(
      { suggestedDays: 14, urgency: "routine", reasoning: "Default 2-week follow-up", reminderNote: "General check-up" },
      { status: 200 }
    );
  }
}
