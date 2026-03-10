"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "./auth";
import { checkPermission } from "@/lib/permissions";

export async function createAppointment(data: {
  patientId: string;
  doctorId?: string;
  dateTime: Date;
  duration?: number;
  reason: string;
  notes?: string;
}) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:create")) {
      return { success: false, error: "Unauthorized: appointments:create permission required" };
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        dateTime: data.dateTime,
        duration: data.duration || 30,
        reason: data.reason,
        notes: data.notes,
        status: "scheduled",
      },
      include: {
        patient: true,
        doctor: true,
      },
    });

    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    revalidatePath("/management");
    revalidatePath("/portal");

    return { success: true, appointment };
  } catch (error) {
    console.error("Create appointment error:", error);
    return { success: false, error: "Failed to create appointment" };
  }
}

export async function getAppointments(filters?: {
  patientId?: string;
  doctorId?: string;
  status?: string;
  fromDate?: Date;
  toDate?: Date;
}) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:read")) {
      return [];
    }

    const where: any = {};

    if (filters?.patientId) where.patientId = filters.patientId;
    if (filters?.doctorId) where.doctorId = filters.doctorId;
    if (filters?.status) where.status = filters.status;
    if (filters?.fromDate || filters?.toDate) {
      where.dateTime = {};
      if (filters.fromDate) where.dateTime.gte = filters.fromDate;
      if (filters.toDate) where.dateTime.lte = filters.toDate;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: true,
        doctor: true,
      },
      orderBy: {
        dateTime: "asc",
      },
    });

    return appointments;
  } catch (error) {
    console.error("Get appointments error:", error);
    return [];
  }
}

export async function getAppointmentById(id: string) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:read")) {
      return null;
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
      },
    });
    return appointment;
  } catch (error) {
    console.error("Get appointment error:", error);
    return null;
  }
}

export async function updateAppointment(
  id: string,
  data: {
    dateTime?: Date;
    duration?: number;
    reason?: string;
    status?: string;
    notes?: string;
    doctorId?: string;
  }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:update")) {
      return { success: false, error: "Unauthorized: appointments:update permission required" };
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data,
      include: {
        patient: true,
        doctor: true,
      },
    });

    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    revalidatePath("/management");
    revalidatePath("/portal");

    return { success: true, appointment };
  } catch (error) {
    console.error("Update appointment error:", error);
    return { success: false, error: "Failed to update appointment" };
  }
}

export async function cancelAppointment(id: string) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:cancel")) {
      return { success: false, error: "Unauthorized: appointments:cancel permission required" };
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: "cancelled" },
      include: {
        patient: true,
        doctor: true,
      },
    });

    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    revalidatePath("/management");
    revalidatePath("/portal");

    return { success: true, appointment };
  } catch (error) {
    console.error("Cancel appointment error:", error);
    return { success: false, error: "Failed to cancel appointment" };
  }
}

export async function completeAppointment(id: string, notes?: string) {
  try {
    const user = await getCurrentUser();
    if (!user || !checkPermission(user.role, "appointments:update")) {
      return { success: false, error: "Unauthorized: appointments:update permission required" };
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: "completed",
        notes: notes || undefined,
      },
      include: {
        patient: true,
        doctor: true,
      },
    });

    revalidatePath("/doctor");
    revalidatePath("/doctor/appointments");
    revalidatePath("/management");
    revalidatePath("/portal");

    return { success: true, appointment };
  } catch (error) {
    console.error("Complete appointment error:", error);
    return { success: false, error: "Failed to complete appointment" };
  }
}

export async function getTodaysAppointments() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return getAppointments({
    fromDate: today,
    toDate: tomorrow,
  });
}

export async function getUpcomingAppointments(patientId?: string) {
  const now = new Date();

  return getAppointments({
    patientId,
    fromDate: now,
    status: "scheduled",
  });
}
