import { sendFollowUpNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const patient = {
      id: "test-patient-id",
      name: "Test Patient",
      email: "test@example.com",
      phone: "918122624469",
    };

    const result = await sendFollowUpNotification(
      patient,
      new Date().toISOString(),
      "General checkup follow-up"
    );

    return NextResponse.json({
      success: true,
      message: "Notification sent (email + SMS + in-app)",
      debug: {
        emailResult: result.emailResult,
        smsResult: result.smsResult,
        note: "Resend free tier with onboarding@resend.dev can only deliver to the email on your Resend account. Verify a custom domain at resend.com/domains to send to any address.",
      },
    });
  } catch (error) {
    console.error("Test notification failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: String(error),
        hint: "Check server console for full stack trace",
      },
      { status: 500 }
    );
  }
}
