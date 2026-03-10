'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/auth-provider';
import { PortalSidebar, PortalSidebarContent } from '@/components/layout/portal-sidebar';
import { PortalHeader } from '@/components/layout/portal-header';
import { RealtimeRefresh } from '@/components/dashboard/realtime-refresh';
import { ChatPanel } from '@/components/chat/chat-panel';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const userRole = user.user_metadata?.role;
      
      // Redirect non-patient users to appropriate dashboard
      if (userRole && userRole !== 'patient') {
        if (userRole === 'doctor') {
          router.replace('/doctor');
        } else if (userRole === 'admin' || userRole === 'staff') {
          router.replace('/management');
        } else {
          router.replace('/');
        }
      }
    }
  }, [user, loading, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="mt-4 text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render portal for non-patient users (redirect will happen)
  if (user?.user_metadata?.role && user.user_metadata.role !== 'patient') {
    return null;
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <RealtimeRefresh />

      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <PortalSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((prev) => !prev)}
        />
      </div>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Patient portal navigation menu
          </SheetDescription>
          <PortalSidebarContent />
        </SheetContent>
      </Sheet>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <PortalHeader onMobileMenuToggle={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto scroll-smooth p-4 lg:p-6 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
          {children}
        </main>
      </div>

      {/* Floating AI Chat */}
      <ChatPanel apiEndpoint="/api/ai/patient-chat" variant="patient" />
    </div>
  );
}
