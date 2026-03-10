"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { checkPermission, type Permission } from "@/lib/permissions";
import { UserRole } from "@prisma/client";

export function usePermissions() {
  const { user } = useAuth();

  const role = (user as any)?.role as UserRole | undefined;

  const can = (permission: Permission): boolean => {
    if (!role) return false;
    return checkPermission(role, permission);
  };

  const canAny = (permissions: Permission[]): boolean => {
    if (!role) return false;
    return permissions.some((permission) => checkPermission(role, permission));
  };

  const canAll = (permissions: Permission[]): boolean => {
    if (!role) return false;
    return permissions.every((permission) => checkPermission(role, permission));
  };

  return {
    can,
    canAny,
    canAll,
    role,
    isDoctor: role === "doctor" || role === "admin",
    isManagement: role === "staff",
    isPatient: role === "patient",
    isAdmin: role === "admin",
  };
}