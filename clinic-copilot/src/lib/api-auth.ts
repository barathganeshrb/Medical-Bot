import { NextResponse } from "next/server";
import { getCurrentUser } from "./actions/auth";
import { checkPermission, type Permission } from "./permissions";
import type { UserRole } from "@prisma/client";

/**
 * Requires authentication for API routes.
 * Returns the current user or throws a 401 Unauthorized response.
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  
  if (!user) {
    throw NextResponse.json(
      { error: "Unauthorized. Please log in." },
      { status: 401 }
    );
  }
  
  return user;
}

/**
 * Requires a specific permission for the current user.
 * Throws a 403 Forbidden response if the user doesn't have the permission.
 */
export async function requirePermission(role: UserRole | string, permission: Permission) {
  const hasPermission = checkPermission(role, permission);
  
  if (!hasPermission) {
    throw NextResponse.json(
      { error: `Forbidden. Required permission: ${permission}` },
      { status: 403 }
    );
  }
}

/**
 * Combined helper: requires auth and checks permission in one call.
 * Returns the authenticated user or throws 401/403.
 */
export async function requireAuthWithPermission(permission: Permission) {
  const user = await requireAuth();
  await requirePermission(user.role, permission);
  return user;
}
