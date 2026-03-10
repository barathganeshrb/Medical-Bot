import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Role-based route access map
const ROLE_ROUTES: Record<string, string[]> = {
  doctor: ["/doctor"],
  admin: ["/doctor", "/management"],
  staff: ["/management"],
  patient: ["/portal"],
};

// Where to redirect each role when they access an unauthorized route
const ROLE_DASHBOARDS: Record<string, string> = {
  doctor: "/doctor",
  admin: "/doctor",
  staff: "/management",
  patient: "/portal",
};

function isAuthorizedForRoute(role: string, pathname: string): boolean {
  const allowedPrefixes = ROLE_ROUTES[role];
  if (!allowedPrefixes) return false;

  // Check if the pathname starts with any allowed prefix
  return allowedPrefixes.some((prefix) => pathname.startsWith(prefix));
}

function needsRoleCheck(pathname: string): boolean {
  return (
    pathname.startsWith("/doctor") ||
    pathname.startsWith("/portal") ||
    pathname.startsWith("/management")
  );
}

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let supabaseResponse = NextResponse.next({ request });

  // Public routes - allow without authentication
  const publicRoutes = ["/login", "/auth", "/api/auth", "/api/"];
  const isPublicRoute = publicRoutes.some((route) =>
    request.nextUrl.pathname.startsWith(route)
  );

  if (isPublicRoute) {
    return supabaseResponse;
  }

  // Check for cookie-based session (management users)
  const cookieUserId = request.cookies.get("clinic_user_id")?.value;
  const cookieUserRole = request.cookies.get("clinic_user_role")?.value;

  if (cookieUserId && cookieUserRole) {
    // Cookie-based user authenticated — enforce role-based access
    if (needsRoleCheck(request.nextUrl.pathname)) {
      if (!isAuthorizedForRoute(cookieUserRole, request.nextUrl.pathname)) {
        const correctDashboard =
          ROLE_DASHBOARDS[cookieUserRole] || "/login";
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = correctDashboard;
        return NextResponse.redirect(redirectUrl);
      }
    }
    return supabaseResponse;
  }

  // Check for Supabase auth (Google OAuth users)
  if (!url || !key || url === "your-supabase-url") {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user: supabaseUser },
  } = await supabase.auth.getUser();

  if (!supabaseUser) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  // For Supabase OAuth users, check role from user_metadata or app_metadata
  // The role is stored in Prisma, but we can use app_metadata as a cache
  // For now, we allow through and let layout-level checks handle fine-grained access
  // This is because reading Prisma in middleware adds latency to every request

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
