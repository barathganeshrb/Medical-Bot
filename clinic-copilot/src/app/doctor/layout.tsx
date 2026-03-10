"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { usePermissions } from "@/hooks/use-permissions";
import { AppShell } from "@/components/layout/app-shell";
import { Loader2 } from "lucide-react";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { can, isDoctor, isAdmin, role } = usePermissions();

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    // Check if user has permission to access doctor dashboard
    const hasAccess = isDoctor || isAdmin || can("dashboard:doctor");

    if (!hasAccess) {
      // Redirect to appropriate dashboard based on role
      if (role === "staff") {
        router.push("/management");
      } else if (role === "patient") {
        router.push("/portal");
      } else {
        router.push("/");
      }
    }
  }, [user, authLoading, isDoctor, isAdmin, can, role, router]);

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Don't render if user doesn't have access (will redirect)
  if (!user || (!isDoctor && !isAdmin && !can("dashboard:doctor"))) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}
