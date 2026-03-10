"use server";

import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

export async function getReports(status?: string) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "reports:read")) {
    return [];
  }

  const where = status ? { status } : {};
  return prisma.report.findMany({
    where,
    include: { patient: true, visit: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createReport(data: unknown) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "reports:create")) {
    throw new Error("Unauthorized: reports:create permission required");
  }

  const validated = reportSchema.parse(data);
  const report = await prisma.report.create({ data: validated });
  revalidatePath("/reports");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
  revalidatePath(`/patients/${validated.patientId}`);
  return report;
}

export async function updateReportStatus(
  id: string,
  status: string,
  isAbnormal?: boolean,
  notes?: string
) {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "reports:update")) {
    throw new Error("Unauthorized: reports:update permission required");
  }

  const data: Record<string, unknown> = { status };
  if (isAbnormal !== undefined) data.isAbnormal = isAbnormal;
  if (notes !== undefined) data.notes = notes;
  if (status === "received") data.receivedDate = new Date();

  const report = await prisma.report.update({ where: { id }, data });
  revalidatePath("/reports");
  revalidatePath("/");
  revalidatePath("/management");
  revalidatePath("/doctor");
  return report;
}

export async function getPendingReports() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "reports:read")) {
    return [];
  }

  return prisma.report.findMany({
    where: { status: "pending" },
    include: { patient: true },
    orderBy: { expectedDate: "asc" },
  });
}

export async function getOverdueReports() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "reports:read")) {
    return [];
  }

  const now = new Date();
  return prisma.report.findMany({
    where: {
      expectedDate: { lt: now },
      status: "pending",
    },
    include: { patient: true },
    orderBy: { expectedDate: "asc" },
  });
}
