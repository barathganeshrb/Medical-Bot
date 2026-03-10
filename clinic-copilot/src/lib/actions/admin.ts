"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

/**
 * Safely clears all clinic data (patients and related records) without
 * deleting users or table schemas. Respects FK constraints by deleting
 * in the correct order.
 */
export async function clearClinicData() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return { success: false, error: "Only admins can clear clinic data" };
  }

  // Delete in FK-safe order: child records first
  const deleted = await prisma.$transaction(async (tx) => {
    const appointments = await tx.appointment.deleteMany({});
    const reports = await tx.report.deleteMany({});
    const followUps = await tx.followUp.deleteMany({});
    const visits = await tx.visit.deleteMany({});
    // Unlink user-patient references before deleting patients
    await tx.user.updateMany({
      where: { patientId: { not: null } },
      data: { patientId: null },
    });
    const patients = await tx.patient.deleteMany({});

    return {
      appointments: appointments.count,
      reports: reports.count,
      followUps: followUps.count,
      visits: visits.count,
      patients: patients.count,
    };
  });

  return { success: true, deleted };
}

/**
 * Returns a summary of current clinic data counts.
 */
export async function getClinicDataSummary() {
  const user = await getCurrentUser();
  if (!user || !checkPermission(user.role, "patients:read")) {
    return null;
  }

  const [patients, visits, followUps, reports, appointments] = await Promise.all([
    prisma.patient.count(),
    prisma.visit.count(),
    prisma.followUp.count(),
    prisma.report.count(),
    prisma.appointment.count(),
  ]);

  return { patients, visits, followUps, reports, appointments };
}
