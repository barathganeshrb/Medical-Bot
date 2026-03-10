"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";
import { sendReminderNotification } from "@/lib/notifications";

export async function getNotifications(limit = 20) {
  const user = await getCurrentUser();
  if (!user) return [];

  // Staff/admin/doctor see staff notifications; patients see patient notifications
  if (user.role === "patient" && user.patientId) {
    return prisma.notification.findMany({
      where: { patientId: user.patientId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  return prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

export async function getUnreadNotificationCount() {
  const user = await getCurrentUser();
  if (!user) return 0;

  if (user.role === "patient" && user.patientId) {
    return prisma.notification.count({
      where: { patientId: user.patientId, isRead: false },
    });
  }

  return prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });
}

export async function markNotificationRead(id: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  await prisma.notification.update({
    where: { id },
    data: { isRead: true },
  });

  revalidatePath("/portal/notifications");
  revalidatePath("/management");
}

export async function markAllNotificationsRead() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  if (user.role === "patient" && user.patientId) {
    await prisma.notification.updateMany({
      where: { patientId: user.patientId, isRead: false },
      data: { isRead: true },
    });
  } else {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
  }

  revalidatePath("/portal/notifications");
  revalidatePath("/management");
}

export async function sendManualReminder(followUpId: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:update")) {
    throw new Error("Unauthorized: followups:update permission required");
  }

  const followUp = await prisma.followUp.findUnique({
    where: { id: followUpId },
    include: { patient: true },
  });

  if (!followUp) throw new Error("Follow-up not found");

  const patient = followUp.patient;

  await sendReminderNotification(
    {
      id: patient.id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
    },
    followUp.scheduledDate.toISOString(),
    followUp.reason,
    followUp.id
  );

  revalidatePath("/follow-ups");
  revalidatePath("/management");
  return { success: true };
}
