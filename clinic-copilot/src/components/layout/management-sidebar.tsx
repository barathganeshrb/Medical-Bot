"use client";

import { Home, Calendar, Users, CalendarClock, FileText } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuth } from "@/components/auth/auth-provider";

const navItems = [
  { label: "Dashboard", icon: Home, path: "/management" },
  { label: "Appointments", icon: Calendar, path: "/management/appointments" },
  { label: "Patients", icon: Users, path: "/management/patients" },
  { label: "Follow-ups", icon: CalendarClock, path: "/management/follow-ups" },
  { label: "Reports", icon: FileText, path: "/management/reports" },
];

export function ManagementSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const userRole = (user?.user_metadata?.role as string) || "staff";

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Home className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Management</span>
            <span className="text-xs text-muted-foreground">Operations Dashboard</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive =
              item.path === "/management"
                ? pathname === "/management"
                : pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <Tooltip key={item.path}>
                <TooltipTrigger
                  render={
                    <Link
                      href={item.path}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  }
                />
                <TooltipContent side="right">
                  <p>{item.label}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* User Role Badge */}
        <div className="border-t p-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {userRole}
            </Badge>
            <span className="text-xs text-muted-foreground">Role</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function ManagementSidebarMobile() {
  const pathname = usePathname();
  const { user } = useAuth();

  const userRole = (user?.user_metadata?.role as string) || "staff";

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Home className="h-5 w-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold">Management</span>
          <span className="text-xs text-muted-foreground">Operations Dashboard</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => {
          const isActive =
            item.path === "/management"
              ? pathname === "/management"
              : pathname.startsWith(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Role Badge */}
      <div className="border-t p-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="capitalize">
            {userRole}
          </Badge>
          <span className="text-xs text-muted-foreground">Role</span>
        </div>
      </div>
    </div>
  );
}
