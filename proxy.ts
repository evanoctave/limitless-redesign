import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protect /admin/* with a simple password cookie. The cookie is httpOnly
// (set by /api/admin/login) so it isn't readable from client JS.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow the login page and the login API through.
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/login")) {
    return NextResponse.next();
  }

  const token = req.cookies.get("li_admin")?.value;
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected || token !== expected) {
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
