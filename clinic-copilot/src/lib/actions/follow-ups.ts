"use server";

import { prisma } from "@/lib/prisma";
import { followUpSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";
import { sendFollowUpNotification } from "@/lib/notifications";

export async function getFollowUps(status?: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:read")) {
    return [];
  }

  const where = status ? { status } : {};
  return prisma.followUp.findMany({
    where,
    include: { patient: true, visit: true },
    orderBy: { scheduledDate: "asc" },
  });
}

export async function createFollowUp(data: unknown) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:create")) {
    throw new Error("Unauthorized: followups:create permission required");
  }

  const validated = followUpSchema.parse(data);
  const followUp = await prisma.followUp.create({
    data: validated,
    include: { patient: true },
  });

  // Send email + SMS + in-app notifications using patient's registered contact info
  sendFollowUpNotification(
    {
      id: followUp.patient.id,
      name: followUp.patient.name,
      email: followUp.patient.email,
      phone: followUp.patient.phone,
    },
    followUp.scheduledDate.toISOString(),
    followUp.reason
  ).then((result) => {
    console.log("Notification results for follow-up:", followUp.id, result);
  }).catch((err) => console.error("Notification dispatch failed:", err));

  revalidatePath("/follow-ups");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/patients/${validated.patientId}`);
  return followUp;
}

export async function updateFollowUpStatus(id: string, status: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:update")) {
    throw new Error("Unauthorized: followups:update permission required");
  }

  const followUp = await prisma.followUp.update({
    where: { id },
    data: { status },
  });
  revalidatePath("/follow-ups");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
  return followUp;
}

export async function getUpcomingFollowUps(days = 7) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:read")) {
    return [];
  }

  const now = new Date();
  const future = new Date();
  future.setDate(future.getDate() + days);

  return prisma.followUp.findMany({
    where: {
      scheduledDate: { gte: now, lte: future },
      status: "scheduled",
    },
    include: { patient: true },
    orderBy: { scheduledDate: "asc" },
  });
}

export async function getOverdueFollowUps() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:read")) {
    return [];
  }

  const now = new Date();
  return prisma.followUp.findMany({
    where: {
      scheduledDate: { lt: now },
      status: { in: ["scheduled", "overdue"] },
    },
    include: { patient: true },
    orderBy: { scheduledDate: "asc" },
  });
}

export async function markOverdueFollowUps() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "followups:update")) {
    throw new Error("Unauthorized: followups:update permission required");
  }

  const now = new Date();
  await prisma.followUp.updateMany({
    where: {
      scheduledDate: { lt: now },
      status: "scheduled",
    },
    data: { status: "overdue" },
  });
  revalidatePath("/follow-ups");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
}
