import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name, options) {
          response.cookies.set({
            name,
            value: "",
            ...options,
            maxAge: 0,
          });
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();

  const pathname = request.nextUrl.pathname;

  const authRoutes = [
    "/auth/login",
    "/auth/signup",
    "/auth/verify-email",
  ];

  const protectedRoutes = [
    "/participant",
    "/wallet",
    "/transactions",
    "/notifications",
  ];

  // User is logged in and tries to visit login/signup
  if (session && authRoutes.includes(pathname)) {
    return NextResponse.redirect(new URL("/participant", request.url));
  }

  // User isn't logged in and tries to visit protected pages
  if (
    !session &&
    protectedRoutes.some((route) => pathname.startsWith(route))
  ) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/participant/:path*",
    "/wallet/:path*",
    "/transactions/:path*",
    "/notifications/:path*",
    "/auth/login",
    "/auth/signup",
    "/auth/verify-email",
  ],
};