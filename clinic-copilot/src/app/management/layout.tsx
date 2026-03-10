"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ManagementSidebar, ManagementSidebarMobile } from "@/components/layout/management-sidebar";
import { Header } from "@/components/layout/header";
import { useAuth } from "@/components/auth/auth-provider";

export default function ManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      const userRole = user?.role as string;
      
      // Only allow staff and admin users
      if (!user || !userRole || (userRole !== "staff" && userRole !== "admin")) {
        router.push("/login");
      }
    }
  }, [user, loading, router, pathname]);

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // Don't render if not authorized
  const userRole = user?.role as string;
  if (!user || !userRole || (userRole !== "staff" && userRole !== "admin")) {
    return null;
  }

  return (
    <div className="relative flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <ManagementSidebar />
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger className="inline-flex items-center justify-center rounded-md p-2 hover:bg-accent hover:text-accent-foreground lg:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <ManagementSidebarMobile />
            </SheetContent>
          </Sheet>

          {/* Use existing Header component */}
          <div className="flex-1">
            <Header />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
