import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { requireAuthWithPermission } from "@/lib/api-auth";

export async function POST(req: NextRequest) {
  try {
    await requireAuthWithPermission("ai:use");
    
    const { notes, symptoms, diagnosis, prescription, vitals } = await req.json();

    const prompt = `You are a medical documentation assistant. Generate a professional clinical visit summary from the following information.

Patient Visit Details:
- Symptoms: ${symptoms}
- Diagnosis: ${diagnosis}
- Prescription: ${prescription}
- Doctor's Notes: ${notes || "None provided"}
- Vitals: ${vitals ? JSON.stringify(vitals) : "Not recorded"}

Generate a structured clinical summary with:
1. **Chief Complaint**: Brief summary of presenting symptoms
2. **Examination Findings**: Formatted vitals and clinical observations
3. **Diagnosis**: Primary diagnosis with suggested ICD-10 code
4. **Treatment Plan**: Formatted prescription and medication details
5. **Follow-up Recommendation**: Suggested follow-up timeline with reasoning

Format the output in clean markdown. Be professional but concise.`;

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
    });

    return NextResponse.json({ summary: text });
  } catch (error) {
    console.error("AI Summary error:", error);
    return NextResponse.json(
      { error: "Failed to generate summary" },
      { status: 500 }
    );
  }
}
