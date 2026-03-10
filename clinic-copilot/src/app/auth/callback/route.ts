import { createServerClient } from "@supabase/ssr";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const cookieStore = await cookies();

    // Read role hint set by the login page before OAuth redirect
    const roleHint = cookieStore.get("role_hint")?.value as
      | "doctor"
      | "patient"
      | undefined;

    // Collect cookies that Supabase sets during session exchange
    const pendingCookies: {
      name: string;
      value: string;
      options: Record<string, any>;
    }[] = [];

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            pendingCookies.push(...cookiesToSet);
          },
        },
      }
    );

    const { error, data } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Look up user in Prisma by Supabase ID, then fall back to email
      let user = await prisma.user.findUnique({
        where: { id: data.user.id },
        select: { id: true, role: true },
      });

      if (!user && data.user.email) {
        user = await prisma.user.findUnique({
          where: { email: data.user.email },
          select: { id: true, role: true },
        });
      }

      // Auto-provision: if Google user doesn't exist in Prisma yet, create them
      // Use role hint from login page (defaults to "doctor" if no hint)
      if (!user && data.user.email) {
        const provisionRole = roleHint === "patient" ? "patient" : "doctor";
        try {
          if (provisionRole === "patient") {
            // Create user with linked Patient record
            user = await prisma.user.create({
              data: {
                id: data.user.id,
                email: data.user.email,
                name:
                  data.user.user_metadata?.full_name || data.user.email,
                role: "patient",
                avatarUrl: data.user.user_metadata?.avatar_url || null,
                patient: {
                  create: {
                    patientUid: `CC-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`,
                    name:
                      data.user.user_metadata?.full_name || data.user.email,
                    email: data.user.email,
                    phone: "",
                    age: 0,
                    gender: "Not specified",
                  },
                },
              },
              select: { id: true, role: true },
            });
          } else {
            // Create doctor user (no linked patient record)
            user = await prisma.user.create({
              data: {
                id: data.user.id,
                email: data.user.email,
                name:
                  data.user.user_metadata?.full_name || data.user.email,
                role: "doctor",
                avatarUrl: data.user.user_metadata?.avatar_url || null,
              },
              select: { id: true, role: true },
            });
          }
        } catch (provisionError) {
          console.error("Failed to auto-provision OAuth user:", provisionError);
        }
      }

      // Determine redirect URL based on role
      let redirectPath = next;
      if (user) {
        if (user.role === "doctor" || user.role === "admin") {
          redirectPath = "/doctor";
        } else if (user.role === "staff") {
          redirectPath = "/management";
        } else if (user.role === "patient") {
          redirectPath = "/portal";
        }
      }

      const response = NextResponse.redirect(`${origin}${redirectPath}`);

      // Apply Supabase session cookies to the redirect response
      for (const { name, value, options } of pendingCookies) {
        response.cookies.set(name, value, options);
      }

      // Clean up the role hint cookie
      response.cookies.set("role_hint", "", { maxAge: 0, path: "/" });

      return response;
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
