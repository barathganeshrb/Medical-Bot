import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/actions/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        patientId: user.patientId,
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}
