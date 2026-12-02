import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_TTL_MS, createSessionToken, passwordMatches } from "@/lib/adminSession";

export async function POST(req: Request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json(
      { error: "Admin password not set (ADMIN_PASSWORD)." },
      { status: 503 },
    );
  }

  const form = await req.formData();
  const password = String(form.get("password") ?? "");

  if (!(await passwordMatches(password, expected))) {
    // Slow down online guessing.
    await new Promise((r) => setTimeout(r, 750));
    const url = new URL("/admin/login", req.url);
    url.searchParams.set("error", "1");
    return NextResponse.redirect(url, { status: 303 });
  }

  // Only allow relative, same-site paths to avoid open-redirect abuse.
  const rawFrom = String(form.get("from") ?? "/admin");
  const from = rawFrom.startsWith("/") && !rawFrom.startsWith("//")
    ? rawFrom
    : "/admin";
  const res = NextResponse.redirect(new URL(from, req.url), {
    status: 303,
  });
  res.cookies.set(ADMIN_COOKIE, await createSessionToken(expected), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return res;
}
