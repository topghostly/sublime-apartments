import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: without a session cookie, admin screens go straight to sign-in
// instead of streaming a loading screen first. The real check (valid, unexpired session,
// person not disabled, permission) happens on the server in lib/auth/session.ts.

const PUBLIC_ADMIN = ["/admin/login", "/admin/setup/", "/admin/key"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_ADMIN.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (!request.cookies.has("sa_session")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
