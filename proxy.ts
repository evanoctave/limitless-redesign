import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";

// Protect /admin/* with a signed, expiring session cookie (httpOnly, set by
// /api/admin/login). See lib/adminSession.ts.
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow the login page and the login API through.
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/login")) {
    return NextResponse.next();
  }

  const token = req.cookies.get(ADMIN_COOKIE)?.value;

  if (!(await verifySessionToken(token, process.env.ADMIN_PASSWORD))) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
