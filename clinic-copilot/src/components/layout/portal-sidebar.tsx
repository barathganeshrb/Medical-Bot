"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Calendar,
  Activity,
  FileText,
  CalendarClock,
  Pill,
  Clock,
  UserCircle,
  Bell,
  PanelLeftClose,
  PanelLeft,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

const portalNavItems = [
  { label: "Dashboard", icon: Home, path: "/portal" },
  { label: "My Appointments", icon: Calendar, path: "/portal/appointments" },
  { label: "Medical History", icon: Activity, path: "/portal/visits" },
  { label: "Lab Reports", icon: FileText, path: "/portal/reports" },
  { label: "Follow-ups", icon: CalendarClock, path: "/portal/follow-ups" },
  { label: "Prescriptions", icon: Pill, path: "/portal/prescriptions" },
  { label: "Health Timeline", icon: Clock, path: "/portal/timeline" },
  { label: "Profile", icon: UserCircle, path: "/portal/profile" },
  { label: "Notifications", icon: Bell, path: "/portal/notifications" },
];

interface PortalSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function PortalSidebar({ collapsed, onToggle }: PortalSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 256 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="relative flex h-full flex-col border-r border-border bg-white"
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <Heart className="size-5" fill="currentColor" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden whitespace-nowrap text-lg font-semibold text-foreground"
            >
              Patient Portal
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {portalNavItems.map((item) => {
          const isActive =
            item.path === "/portal"
              ? pathname === "/portal"
              : pathname.startsWith(item.path);

          const linkContent = (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "size-5 shrink-0",
                  isActive ? "text-blue-600" : "text-muted-foreground"
                )}
              />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.15 }}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {isActive && (
                <motion.div
                  layoutId="portal-sidebar-active"
                  className="absolute left-0 h-8 w-[3px] rounded-r-full bg-blue-600"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.path}>
                <TooltipTrigger render={<div />}>
                  {linkContent}
                </TooltipTrigger>
                <TooltipContent side="right">{item.label}</TooltipContent>
              </Tooltip>
            );
          }

          return linkContent;
        })}
      </nav>

      <Separator />

      {/* Role badge & collapse toggle */}
      <div className="flex items-center justify-between px-3 py-3">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Badge variant="secondary" className="text-xs">
                Patient
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggle}
          className="ml-auto shrink-0"
        >
          {collapsed ? (
            <PanelLeft className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
      </div>
    </motion.aside>
  );
}

/** Portal sidebar content for mobile sheet overlay */
export function PortalSidebarContent() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 px-4">
        <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <Heart className="size-5" fill="currentColor" />
        </div>
        <span className="text-lg font-semibold">Patient Portal</span>
      </div>
      <Separator />
      <nav className="flex-1 space-y-1 px-3 py-4">
        {portalNavItems.map((item) => {
          const isActive =
            item.path === "/portal"
              ? pathname === "/portal"
              : pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-600"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "size-5",
                  isActive ? "text-blue-600" : "text-muted-foreground"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Separator />
      <div className="px-4 py-3">
        <Badge variant="secondary" className="text-xs">
          Patient
        </Badge>
      </div>
    </div>
  );
}
