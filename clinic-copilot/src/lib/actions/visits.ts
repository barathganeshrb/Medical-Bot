"use server";

import { prisma } from "@/lib/prisma";
import { visitSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

export async function getVisits(patientId?: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:read")) {
    return [];
  }

  const where = patientId ? { patientId } : {};
  return prisma.visit.findMany({
    where,
    include: { patient: true },
    orderBy: { visitDate: "desc" },
  });
}

export async function getVisit(id: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:read")) {
    return null;
  }

  return prisma.visit.findUnique({
    where: { id },
    include: { patient: true, followUps: true, reports: true },
  });
}

export async function createVisit(data: unknown) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:create")) {
    throw new Error("Unauthorized: visits:create permission required");
  }

  const validated = visitSchema.parse(data);
  const visit = await prisma.visit.create({
    data: {
      ...validated,
      vitals: validated.vitals ?? undefined,
    },
  });
  revalidatePath("/");
  revalidatePath("/patients");
  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/patients/${validated.patientId}`);
  return visit;
}

export async function updateVisitSummary(id: string, aiSummary: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:update")) {
    throw new Error("Unauthorized: visits:update permission required");
  }

  const visit = await prisma.visit.update({
    where: { id },
    data: { aiSummary },
  });
  revalidatePath(`/patients/${visit.patientId}`);
  return visit;
}

export async function getVisitsThisWeek() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:read")) {
    return [];
  }

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  return prisma.visit.findMany({
    where: {
      visitDate: { gte: startOfWeek },
    },
    include: { patient: true },
    orderBy: { visitDate: "desc" },
  });
}

export async function getRecentVisits(limit = 5) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:read")) {
    return [];
  }

  return prisma.visit.findMany({
    include: { patient: true },
    orderBy: { visitDate: "desc" },
    take: limit,
  });
}

export async function getTodayVisits() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:read")) {
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return prisma.visit.findMany({
    where: {
      visitDate: { gte: today, lt: tomorrow },
    },
    include: { patient: true },
    orderBy: { visitDate: "asc" },
  });
}
