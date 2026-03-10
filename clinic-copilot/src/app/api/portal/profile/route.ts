import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const profileUpdateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone must be at least 10 digits"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
});

async function getCurrentPatientId(): Promise<string | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get("clinic_user_id")?.value;

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { patientId: true },
  });

  return user?.patientId || null;
}

export async function GET() {
  try {
    const patientId = await getCurrentPatientId();

    if (!patientId) {
      return NextResponse.json(
        { error: "Unauthorized. Patient profile not found." },
        { status: 401 }
      );
    }

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      select: {
        id: true,
        name: true,
        age: true,
        gender: true,
        phone: true,
        email: true,
        address: true,
        medicalHistory: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!patient) {
      return NextResponse.json(
        { error: "Patient profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(patient);
  } catch (error) {
    console.error("Error fetching patient profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const patientId = await getCurrentPatientId();

    if (!patientId) {
      return NextResponse.json(
        { error: "Unauthorized. Patient profile not found." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = profileUpdateSchema.parse(body);

    const updatedPatient = await prisma.patient.update({
      where: { id: patientId },
      data: {
        name: validated.name,
        phone: validated.phone,
        email: validated.email || null,
        address: validated.address || null,
      },
      select: {
        id: true,
        name: true,
        age: true,
        gender: true,
        phone: true,
        email: true,
        address: true,
        medicalHistory: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(updatedPatient);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error updating patient profile:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
