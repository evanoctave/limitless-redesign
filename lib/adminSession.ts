// Admin session tokens: `<expiresAtMs>.<hex HMAC-SHA256(ADMIN_PASSWORD, "li_admin:<expiresAtMs>")>`.
// The cookie never contains the password, expires on its own, and changing ADMIN_PASSWORD
// invalidates every outstanding session. Web Crypto only, so it runs in the proxy and in routes.

export const ADMIN_COOKIE = "li_admin";
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const enc = new TextEncoder();

async function hmacHex(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function timingSafeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/** Constant-time password check (compares HMACs so length doesn't leak either). */
export async function passwordMatches(candidate: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([hmacHex(expected, `pw:${candidate}`), hmacHex(expected, `pw:${expected}`)]);
  return timingSafeEqual(a, b);
}

export async function createSessionToken(secret: string, now = Date.now()): Promise<string> {
  const exp = now + SESSION_TTL_MS;
  return `${exp}.${await hmacHex(secret, `li_admin:${exp}`)}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string | undefined,
  now = Date.now(),
): Promise<boolean> {
  if (!token || !secret) return false;
  const dot = token.indexOf(".");
  if (dot < 1) return false;
  const expStr = token.slice(0, dot);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= now) return false;
  return timingSafeEqual(token.slice(dot + 1), await hmacHex(secret, `li_admin:${expStr}`));
}
