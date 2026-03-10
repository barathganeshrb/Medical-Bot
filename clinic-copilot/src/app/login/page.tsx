"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Stethoscope,
  User,
  Lock,
  ShieldCheck,
  Activity,
  Heart,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import DNAModel from "@/components/3d/DNAModel";

const GoogleIcon = () => (
  <svg className="size-5" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

export default function LoginPage() {
  const [loading, setLoading] = useState<"doctor" | "patient" | "management" | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  const supabase = createClient();
  const { user, loading: authLoading } = useAuth();

  // Redirect already-authenticated users to their dashboard
  useEffect(() => {
    if (!authLoading && user) {
      const role = user.role || user.user_metadata?.role;
      if (role === "staff") {
        router.replace("/management");
      } else if (role === "doctor" || role === "admin") {
        router.replace("/doctor");
      } else if (role === "patient") {
        router.replace("/portal");
      } else {
        router.replace("/");
      }
    }
  }, [user, authLoading, router]);

  const handleGoogleSignIn = async (roleHint: "doctor" | "patient") => {
    setLoading(roleHint);
    try {
      // Set role hint cookie so auth callback knows which role to assign
      document.cookie = `role_hint=${roleHint}; path=/; max-age=600; SameSite=Lax`;

      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
    } catch {
      setLoading(null);
      toast.error("Failed to sign in with Google");
    }
  };

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading("management");

    try {
      const response = await fetch("/api/auth/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Signed in successfully");
        window.location.href = "/management";
      } else {
        toast.error(data.error || "Invalid credentials");
        setLoading(null);
      }
    } catch {
      toast.error("Failed to sign in");
      setLoading(null);
    }
  };

  const isLoading = loading !== null;

  return (
    <div className="relative min-h-dvh overflow-y-auto overflow-x-hidden bg-gradient-to-br from-[#0066CC] via-[#0077DD] to-[#00897B]">
      {/* Background decorative elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 size-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute left-1/2 top-1/4 size-64 -translate-x-1/2 rounded-full bg-white/5 blur-3xl" />
      </div>

      {/* Main content — flex column */}
      <div className="relative z-10 flex min-h-dvh flex-col items-center px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="flex size-16 items-center justify-center rounded-2xl bg-white/95 text-[#0066CC] shadow-lg"
        >
          <Stethoscope className="size-8" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="mt-4 text-center"
        >
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Clinic Copilot
          </h1>
          <p className="mt-2 text-sm text-white/70">
            AI Clinical Workflow Assistant
          </p>
        </motion.div>

        {/* 3D DNA Model */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="my-2 w-full max-w-md"
        >
          <DNAModel />
        </motion.div>

        {/* Login Cards — three columns */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.4 }}
          className="flex w-full max-w-5xl flex-col gap-6 lg:flex-row"
        >
        {/* LEFT — Doctor (Google OAuth) */}
        <Card className="flex flex-1 flex-col items-center gap-5 border-0 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-[#0066CC]">
            <Activity className="size-6" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-foreground">Doctor</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              For clinic doctors
            </p>
          </div>

          <div className="flex w-full items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">Google OAuth</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            className="w-full gap-3 py-5 text-sm font-medium"
            variant="outline"
            onClick={() => handleGoogleSignIn("doctor")}
            disabled={isLoading}
          >
            {loading === "doctor" ? (
              <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <GoogleIcon />
            )}
            {loading === "doctor" ? "Signing in..." : "Sign in as Doctor"}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Access doctor dashboard, manage patients & visits
          </p>
        </Card>

        {/* CENTER — Patient (Google OAuth) */}
        <Card className="flex flex-1 flex-col items-center gap-5 border-0 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex size-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Heart className="size-6" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-foreground">Patient</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              For clinic patients
            </p>
          </div>

          <div className="flex w-full items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">Google OAuth</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            className="w-full gap-3 py-5 text-sm font-medium"
            variant="outline"
            onClick={() => handleGoogleSignIn("patient")}
            disabled={isLoading}
          >
            {loading === "patient" ? (
              <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <GoogleIcon />
            )}
            {loading === "patient" ? "Signing in..." : "Sign in as Patient"}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            View your appointments, reports & health records
          </p>
        </Card>

        {/* RIGHT — Management (Username + Password) */}
        <Card className="flex flex-1 flex-col items-center gap-5 border-0 bg-white/95 p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-[#00897B]">
            <ShieldCheck className="size-6" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-foreground">
              Management
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              For clinic staff
            </p>
          </div>

          <form onSubmit={handleCredentialsSignIn} className="w-full space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Username
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full py-5 text-sm font-medium"
              disabled={isLoading}
            >
              {loading === "management" ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Signing in...
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Clinic management & administration
          </p>
        </Card>
      </motion.div>

        {/* Footer */}
        <div className="mt-8 pb-4 text-center">
          <p className="text-xs text-white/50">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-2 text-xs text-white/40"
          >
            Powered by AI · Built for clinicians
          </motion.p>
        </div>
      </div>
    </div>
  );
}
