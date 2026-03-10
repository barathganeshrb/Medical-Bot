"use server";

import { prisma } from "@/lib/prisma";
import { visitVitalsSchema, type VisitVitalsInput } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

export async function generatePatientUid() {
  const year = new Date().getFullYear();
  const prefix = `CC-${year}-`;

  const count = await prisma.patient.count({
    where: { patientUid: { startsWith: prefix } },
  });

  const next = String(count + 1).padStart(5, "0");
  return `${prefix}${next}`;
}

export async function recordVitals(data: VisitVitalsInput) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:create")) {
    throw new Error("Unauthorized: vitals:create permission required");
  }

  const validated = visitVitalsSchema.parse(data);
  const vitals = await prisma.visitVitals.create({
    data: {
      ...validated,
      recordedBy: user.id,
    },
  });

  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/management/patients/${validated.patientId}`);
  return vitals;
}

export async function updateVitals(id: string, data: Partial<VisitVitalsInput>) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:update")) {
    throw new Error("Unauthorized: vitals:update permission required");
  }

  const vitals = await prisma.visitVitals.update({
    where: { id },
    data,
  });

  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/management/patients/${vitals.patientId}`);
  return vitals;
}

export async function getPatientVitals(patientId: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:read")) {
    return [];
  }

  return prisma.visitVitals.findMany({
    where: { patientId },
    include: { recorder: { select: { name: true } } },
    orderBy: { visitDate: "desc" },
  });
}

export async function getLatestVitals(patientId: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:read")) {
    return null;
  }

  return prisma.visitVitals.findFirst({
    where: { patientId },
    include: { recorder: { select: { name: true } } },
    orderBy: { visitDate: "desc" },
  });
}

export async function getTodayVitals(patientId: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:read")) {
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return prisma.visitVitals.findMany({
    where: {
      patientId,
      visitDate: { gte: today, lt: tomorrow },
    },
    include: { recorder: { select: { name: true } } },
    orderBy: { visitDate: "desc" },
  });
}

export async function getTodayAllVitals() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "vitals:read")) {
    return [];
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return prisma.visitVitals.findMany({
    where: {
      visitDate: { gte: today, lt: tomorrow },
    },
    include: {
      patient: { select: { name: true } },
      recorder: { select: { name: true } },
    },
    orderBy: { visitDate: "desc" },
  });
}

export async function linkVitalsToVisit(vitalsId: string, visitId: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "visits:create")) {
    throw new Error("Unauthorized: visits:create permission required");
  }

  const vitals = await prisma.visitVitals.update({
    where: { id: vitalsId },
    data: { visitId },
  });

  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/management/patients/${vitals.patientId}`);
  return vitals;
}
