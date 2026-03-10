"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { AppShell } from "@/components/layout/app-shell";
import type { ReactNode } from "react";

const PUBLIC_ROUTES = ["/login", "/auth"];

export function AuthLayoutWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Routes that have their own layout (sidebar, navbar, etc.)
  const hasOwnLayout = ["/management", "/portal", "/doctor"].some((route) =>
    pathname.startsWith(route)
  );

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-8 animate-spin rounded-full border-2 border-[#0066CC] border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (isPublicRoute || !user || hasOwnLayout) {
    return <>{children}</>;
  }

  return <AppShell>{children}</AppShell>;
}
