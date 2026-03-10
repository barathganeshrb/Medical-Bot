import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/actions/auth";
import { clearClinicData } from "@/lib/actions/admin";

export async function POST() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const result = await clearClinicData();
  return NextResponse.json(result);
}
