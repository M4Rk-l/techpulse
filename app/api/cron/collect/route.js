// The daily job. Vercel calls this and sends CRON_SECRET as a password.
import { timingSafeEqual } from "node:crypto";
import { collectStories } from "@/lib/collector";

export const maxDuration = 60; // seconds

function isAllowed(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // no password set: refuse everyone

  const given = Buffer.from(request.headers.get("authorization") || "");
  const expected = Buffer.from(`Bearer ${secret}`);
  // Compares in constant time, so the password cannot be guessed bit by bit.
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request) {
  if (!isAllowed(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await collectStories();
    const allFailed = Object.keys(result.found).length === 0;
    return Response.json(result, { status: allFailed ? 502 : 200 });
  } catch (error) {
    console.error(`collector: ${error.message}`);
    return Response.json({ error: "Collecting failed" }, { status: 500 });
  }
}
