import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    const response = await resend.emails.send({
      from: process.env.EMAIL_FROM!,
      to,
      subject,
      html,
    });
    if (response.error) {
      console.error("Resend API error:", response.error);
      return null;
    }
    console.log("Email sent successfully to:", to, "ID:", response.data?.id);
    return response;
  } catch (error) {
    console.error("Email sending failed:", error);
    return null;
  }
}
