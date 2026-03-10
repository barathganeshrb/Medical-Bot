"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function loginWithCredentials(
  username: string,
  password: string
): Promise<{ success: boolean; error?: string; userId?: string; role?: string }> {
  try {
    // Find user by username
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.passwordHash) {
      return { success: false, error: "Invalid username or password" };
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return { success: false, error: "Invalid username or password" };
    }

    // Store user session in cookies (simplified session management)
    const cookieStore = await cookies();
    cookieStore.set("clinic_user_id", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    cookieStore.set("clinic_user_role", user.role, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return {
      success: true,
      userId: user.id,
      role: user.role,
    };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "An error occurred during login" };
  }
}

export async function createManagementUser(
  username: string,
  password: string,
  email: string,
  name: string
): Promise<{ success: boolean; error?: string; userId?: string }> {
  try {
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        id: `mgmt_${Date.now()}`,
        username,
        passwordHash,
        email,
        name,
        role: "staff",
      },
    });

    return { success: true, userId: user.id };
  } catch (error: any) {
    console.error("Create user error:", error);
    if (error.code === "P2002") {
      return { success: false, error: "Username or email already exists" };
    }
    return { success: false, error: "Failed to create user" };
  }
}

export async function getCurrentUser() {
  try {
    // Check for cookie-based session first (username/password users - fast path)
    const cookieStore = await cookies();
    const userId = cookieStore.get("clinic_user_id")?.value;

    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { patient: true },
      });
      if (user) return user;
    }

    // Then try Supabase auth (for Google OAuth users)
    try {
      const supabase = await createClient();
      const {
        data: { user: supabaseUser },
      } = await supabase.auth.getUser();

      if (supabaseUser) {
        // Look up by Supabase ID first, then fall back to email
        // (seeded users may have different IDs than Supabase UUIDs)
        let user = await prisma.user.findUnique({
          where: { id: supabaseUser.id },
          include: { patient: true },
        });
        if (!user && supabaseUser.email) {
          user = await prisma.user.findUnique({
            where: { email: supabaseUser.email },
            include: { patient: true },
          });
        }
        return user;
      }
    } catch (supabaseError) {
      console.error("Supabase auth check failed:", supabaseError);
      // Continue - cookie auth already checked above
    }

    return null;
  } catch (error) {
    console.error("Get current user error:", error);
    return null;
  }
}

export async function logoutCredentials() {
  const cookieStore = await cookies();
  cookieStore.delete("clinic_user_id");
  cookieStore.delete("clinic_user_role");
}

export async function getDoctors() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return [];
    }

    const doctors = await prisma.user.findMany({
      where: {
        role: "doctor",
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return doctors;
  } catch (error) {
    console.error("Get doctors error:", error);
    return [];
  }
}
