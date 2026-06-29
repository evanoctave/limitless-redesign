import { NextResponse } from "next/server";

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

  if (password !== expected) {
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
  res.cookies.set("li_admin", expected, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  });
  return res;
}
