import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getVariant } from "@/lib/catalog";
import { setVariantSoldOut } from "@/lib/inventory";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";

async function isAuthorized(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token, process.env.ADMIN_PASSWORD);
}

export async function POST(req: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const variantId = typeof body?.variantId === "string" ? body.variantId : null;
  const soldOut = typeof body?.soldOut === "boolean" ? body.soldOut : null;

  if (!variantId || soldOut === null) {
    return NextResponse.json({ error: "variantId and soldOut are required" }, { status: 400 });
  }
  if (!getVariant(variantId)) {
    return NextResponse.json({ error: "Unknown variantId" }, { status: 404 });
  }

  await setVariantSoldOut(variantId, soldOut);
  return NextResponse.json({ ok: true });
}
