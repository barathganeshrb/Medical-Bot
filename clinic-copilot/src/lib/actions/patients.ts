"use server";

import { prisma } from "@/lib/prisma";
import { patientSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

// Generate a human-readable patient UID in format "CC-YYYY-NNNNN"
async function generatePatientUid(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `CC-${year}-`;

  const lastPatient = await prisma.patient.findFirst({
    where: { patientUid: { startsWith: prefix } },
    orderBy: { patientUid: "desc" },
    select: { patientUid: true },
  });

  let nextSeq = 1;
  if (lastPatient?.patientUid) {
    const seqStr = lastPatient.patientUid.replace(prefix, "");
    nextSeq = parseInt(seqStr, 10) + 1;
  }

  return `${prefix}${String(nextSeq).padStart(5, "0")}`;
}

export async function getPatients(search?: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:read")) {
    return [];
  }

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { email: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  return prisma.patient.findMany({
    where,
    include: {
      _count: { select: { visits: true, followUps: true, reports: true } },
      visitVitals: {
        orderBy: { visitDate: "desc" },
        take: 1,
        select: {
          visitDate: true,
          temperature: true,
          bloodPressure: true,
          heartRate: true,
          spo2: true,
          weight: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getPatient(id: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:read")) {
    return null;
  }

  return prisma.patient.findUnique({
    where: { id },
    include: {
      visits: { orderBy: { visitDate: "desc" }, take: 10 },
      followUps: { orderBy: { scheduledDate: "desc" }, take: 10 },
      reports: { orderBy: { createdAt: "desc" }, take: 10 },
      visitVitals: {
        orderBy: { visitDate: "desc" },
        take: 10,
        include: {
          recorder: { select: { name: true } },
        },
      },
    },
  });
}

export async function createPatient(data: unknown) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:create")) {
    throw new Error("Unauthorized: patients:create permission required");
  }

  const validated = patientSchema.parse(data);
  const patientUid = await generatePatientUid();
  const patient = await prisma.patient.create({
    data: { ...validated, patientUid },
  });
  revalidatePath("/patients");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
  return patient;
}

export async function updatePatient(id: string, data: unknown) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:update")) {
    throw new Error("Unauthorized: patients:update permission required");
  }

  const validated = patientSchema.parse(data);
  const patient = await prisma.patient.update({ where: { id }, data: validated });
  revalidatePath("/patients");
  revalidatePath(`/patients/${id}`);
  revalidatePath("/management");
  revalidatePath("/doctor");
  return patient;
}

export async function deletePatient(id: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:delete")) {
    throw new Error("Unauthorized: patients:delete permission required");
  }

  // Disconnect any User account linked to this patient to avoid FK constraint
  await prisma.user.updateMany({
    where: { patientId: id },
    data: { patientId: null },
  });

  await prisma.patient.delete({ where: { id } });
  revalidatePath("/patients");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
}

export async function searchPatients(query: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:read")) {
    return [];
  }

  return prisma.patient.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { phone: { contains: query } },
        { email: { contains: query, mode: "insensitive" } },
        { medicalHistory: { contains: query, mode: "insensitive" } },
        { patientUid: { contains: query, mode: "insensitive" } },
      ],
    },
    select: {
      id: true,
      patientUid: true,
      name: true,
      age: true,
      gender: true,
      phone: true,
      email: true,
      medicalHistory: true,
      createdAt: true,
      updatedAt: true,
    },
    take: 10,
    orderBy: { name: "asc" },
  });
}

export async function getPatientsWithDetails(search?: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:read")) {
    return [];
  }

  const where = search
    ? {
        OR: [
          { name: { contains: search, mode: "insensitive" as const } },
          { phone: { contains: search } },
          { email: { contains: search, mode: "insensitive" as const } },
          { patientUid: { contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  return prisma.patient.findMany({
    where,
    include: {
      _count: { 
        select: { 
          visits: true, 
          followUps: true, 
          reports: true,
          appointments: true,
        } 
      },
      visits: {
        orderBy: { visitDate: "desc" },
        take: 1,
        select: {
          visitDate: true,
        },
      },
      appointments: {
        where: {
          dateTime: { gte: new Date() },
          status: { in: ["scheduled", "confirmed"] },
        },
        orderBy: { dateTime: "asc" },
        take: 1,
        select: {
          dateTime: true,
          reason: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}
