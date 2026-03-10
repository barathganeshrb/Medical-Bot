import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/actions/auth";
import { getClinicDataSummary } from "@/lib/actions/admin";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !["admin", "staff"].includes(user.role)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const summary = await getClinicDataSummary();
  return NextResponse.json(summary);
}
