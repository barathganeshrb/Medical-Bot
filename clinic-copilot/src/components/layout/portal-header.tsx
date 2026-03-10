"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { LogOut, Menu, UserCircle } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { NotificationBell } from "@/components/notifications/notification-bell";

const portalRouteTitles: Record<string, string> = {
  "/portal": "Dashboard",
  "/portal/appointments": "My Appointments",
  "/portal/visits": "Medical History",
  "/portal/reports": "Lab Reports",
  "/portal/follow-ups": "Follow-ups",
  "/portal/prescriptions": "Prescriptions",
  "/portal/timeline": "Health Timeline",
  "/portal/profile": "Profile",
  "/portal/notifications": "Notifications",
};

interface PortalHeaderProps {
  onMobileMenuToggle?: () => void;
}

export function PortalHeader({ onMobileMenuToggle }: PortalHeaderProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const pageTitle = useMemo(() => {
    if (portalRouteTitles[pathname]) return portalRouteTitles[pathname];
    for (const [path, title] of Object.entries(portalRouteTitles)) {
      if (path !== "/portal" && pathname.startsWith(path)) return title;
    }
    return "Patient Portal";
  }, [pathname]);

  const userInitials = useMemo(() => {
    const name = user?.user_metadata?.full_name ?? user?.email ?? "";
    return name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [user]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-white px-4 lg:px-6">
      {/* Left: Mobile menu + Page title */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          className="lg:hidden"
          onClick={onMobileMenuToggle}
        >
          <Menu className="size-5" />
        </Button>
        <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>
      </div>

      {/* Right: Notifications + User */}
      <div className="flex items-center gap-2">
        <NotificationBell />

        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2 rounded-lg px-2 py-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Avatar size="sm">
              <AvatarImage
                src={user?.user_metadata?.avatar_url}
                alt={user?.user_metadata?.full_name ?? "Patient"}
              />
              <AvatarFallback>{userInitials || "P"}</AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium lg:inline-block">
              {user?.user_metadata?.full_name ?? user?.email ?? "Patient"}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.location.href = '/portal/profile'}>
              <UserCircle className="size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={signOut}>
              <LogOut className="size-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
