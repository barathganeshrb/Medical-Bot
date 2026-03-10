import { sendEmail } from "./email";
import { sendSMS } from "./sms";
import { prisma } from "./prisma";

interface PatientContact {
  id: string;
  name: string;
  email: string | null;
  phone: string;
}

export async function sendFollowUpNotification(
  patient: PatientContact,
  followUpDate: string,
  reason: string
) {
  const formattedDate = new Date(followUpDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Send email (only if patient has registered email)
  let emailResult = null;
  if (patient.email) {
    emailResult = await sendEmail({
      to: patient.email,
      subject: "Follow-up Appointment Scheduled — Clinic Copilot",
      html: `
        <h2>Hello ${patient.name},</h2>
        <p>Your follow-up appointment at <b>Clinic Copilot</b> has been scheduled.</p>
        <p><b>Appointment Date:</b> ${formattedDate}</p>
        <p><b>Reason:</b> ${reason}</p>
        <p>Please visit the clinic on time.</p>
        <p>If you need to reschedule, please contact the clinic.</p>
        <br/>
        <p>Thank you,<br/>Clinic Copilot</p>
      `,
    });
  }

  // Send SMS to registered phone number
  const smsResult = await sendSMS(patient.phone, patient.name, formattedDate);

  // Create in-app notification for patient portal
  await prisma.notification.create({
    data: {
      patientId: patient.id,
      type: "followup_scheduled",
      title: "Follow-up Appointment Scheduled",
      message: `Your follow-up on ${formattedDate} for "${reason}" has been scheduled. Please visit the clinic on time.`,
      metadata: { followUpDate, reason },
    },
  });

  // Create in-app notification for management/staff dashboard
  const staffUsers = await prisma.user.findMany({
    where: { role: { in: ["admin", "staff", "doctor"] } },
    select: { id: true },
  });

  if (staffUsers.length > 0) {
    await prisma.notification.createMany({
      data: staffUsers.map((user) => ({
        userId: user.id,
        type: "followup_scheduled" as const,
        title: "New Follow-up Scheduled",
        message: `Follow-up for ${patient.name} scheduled on ${formattedDate}. Reason: ${reason}`,
        metadata: { patientId: patient.id, followUpDate, reason },
      })),
    });
  }

  return { emailResult, smsResult };
}

export async function sendReminderNotification(
  patient: PatientContact,
  followUpDate: string,
  reason: string,
  followUpId: string
) {
  const formattedDate = new Date(followUpDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Send reminder email
  if (patient.email) {
    await sendEmail({
      to: patient.email,
      subject: "Appointment Reminder — Clinic Copilot",
      html: `
        <h2>Hello ${patient.name},</h2>
        <p>This is a friendly reminder about your upcoming appointment at <b>Clinic Copilot</b>.</p>
        <p><b>Appointment Date:</b> ${formattedDate}</p>
        <p><b>Reason:</b> ${reason}</p>
        <p>Please contact the clinic if you need to reschedule.</p>
        <br/>
        <p>Thank you,<br/>Clinic Copilot</p>
      `,
    });
  }

  // Send reminder SMS
  await sendSMS(patient.phone, patient.name, formattedDate);

  // Create in-app reminder notification for patient
  await prisma.notification.create({
    data: {
      patientId: patient.id,
      type: "followup_reminder",
      title: "Appointment Reminder",
      message: `Reminder: Your follow-up on ${formattedDate} for "${reason}" is coming up. Please visit the clinic on time.`,
      metadata: { followUpId, followUpDate, reason },
    },
  });

  // Mark reminder as sent on the follow-up record
  await prisma.followUp.update({
    where: { id: followUpId },
    data: { reminderSent: true },
  });
}
