import { createClient } from "@supabase/supabase-js";

// Server-only database client. It uses the SECRET key, which can read and
// change everything, so never import this file from a "use client" component.
let client;

export function getSupabase() {
  if (typeof window !== "undefined") {
    throw new Error("lib/supabase.js must only run on the server");
  }

  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) {
      throw new Error("SUPABASE_URL or SUPABASE_SECRET_KEY is not set");
    }
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return client;
}
