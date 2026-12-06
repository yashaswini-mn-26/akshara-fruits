// Edge-safe helpers (used by middleware too) — no next/headers import here.
import { jwtVerify } from "jose";

export const SESSION_COOKIE = "afc_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const sessionKey = () => new TextEncoder().encode(process.env.SESSION_SECRET ?? "");

export async function verifySession(token?: string): Promise<boolean> {
  if (!token || !process.env.SESSION_SECRET) return false;
  try {
    await jwtVerify(token, sessionKey(), { algorithms: ["HS256"] });
    return true;
  } catch {
    return false;
  }
}
