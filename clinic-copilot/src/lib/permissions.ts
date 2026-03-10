import { UserRole } from "@prisma/client";

export function checkPermission(
  userRole: UserRole | string,
  permission: Permission
): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole as UserRole];
  if (!rolePermissions) return false;
  return rolePermissions.includes(permission);
}

export function hasAnyPermission(
  userRole: UserRole | string,
  permissions: Permission[]
): boolean {
  return permissions.some((permission) =>
    checkPermission(userRole, permission)
  );
}

export function hasAllPermissions(
  userRole: UserRole | string,
  permissions: Permission[]
): boolean {
  return permissions.every((permission) =>
    checkPermission(userRole, permission)
  );
}

export type Permission =
  // Patient Management
  | "patients:create"
  | "patients:read"
  | "patients:update"
  | "patients:delete"
  // Visit Management
  | "visits:create"
  | "visits:read"
  | "visits:update"
  | "visits:delete"
  // Appointment Management
  | "appointments:create"
  | "appointments:read"
  | "appointments:update"
  | "appointments:cancel"
  // Follow-up Management
  | "followups:create"
  | "followups:read"
  | "followups:update"
  | "followups:delete"
  // Report Management
  | "reports:create"
  | "reports:read"
  | "reports:update"
  | "reports:delete"
  // Vitals Management
  | "vitals:create"
  | "vitals:read"
  | "vitals:update"
  // AI Features
  | "ai:use"
  // Dashboard Access
  | "dashboard:doctor"
  | "dashboard:management"
  | "dashboard:patient";

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    "patients:create",
    "patients:read",
    "patients:update",
    "patients:delete",
    "visits:create",
    "visits:read",
    "visits:update",
    "visits:delete",
    "appointments:create",
    "appointments:read",
    "appointments:update",
    "appointments:cancel",
    "followups:create",
    "followups:read",
    "followups:update",
    "followups:delete",
    "reports:create",
    "reports:read",
    "reports:update",
    "reports:delete",
    "vitals:create",
    "vitals:read",
    "vitals:update",
    "ai:use",
    "dashboard:doctor",
    "dashboard:management",
  ],
  doctor: [
    "patients:create",
    "patients:read",
    "patients:update",
    "patients:delete",
    "visits:create",
    "visits:read",
    "visits:update",
    "appointments:create",
    "appointments:read",
    "appointments:update",
    "appointments:cancel",
    "followups:create",
    "followups:read",
    "followups:update",
    "reports:create",
    "reports:read",
    "reports:update",
    "vitals:read",
    "ai:use",
    "dashboard:doctor",
  ],
  staff: [
    "patients:read",
    "patients:create",
    "patients:update",
    "appointments:create",
    "appointments:read",
    "appointments:update",
    "appointments:cancel",
    "followups:create",
    "followups:read",
    "followups:update",
    "reports:read",
    "reports:update",
    "vitals:create",
    "vitals:read",
    "vitals:update",
    "dashboard:management",
  ],
  patient: [
    "appointments:create",
    "appointments:read",
    "visits:read",
    "followups:read",
    "reports:read",
    "vitals:read",
    "dashboard:patient",
  ],
};

export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/doctor": ["dashboard:doctor"],
  "/doctor/patients": ["patients:read"],
  "/doctor/visits": ["visits:create"],
  "/doctor/appointments": ["appointments:read"],
  "/management": ["dashboard:management"],
  "/management/appointments": ["appointments:read"],
  "/management/patients": ["patients:read"],
  "/management/followups": ["followups:read"],
  "/management/reports": ["reports:read"],
  "/portal": ["dashboard:patient"],
  "/portal/appointments": ["appointments:read"],
  "/portal/visits": ["visits:read"],
  "/portal/reports": ["reports:read"],
  "/doctor/vitals": ["vitals:read"],
  "/management/vitals": ["vitals:create", "vitals:read", "vitals:update"],
  "/portal/vitals": ["vitals:read"],
};
