// Chooses which saved stories the AI gets to see.
import { SOURCE_NAMES } from "./collector";
import { getSupabase } from "./supabase";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_CANDIDATES = 60;

export async function getCandidates({ lastSuccessAt, cutoff }) {
  const db = getSupabase();
  const daysAgo = (days) => new Date(cutoff.getTime() - days * DAY_MS).toISOString();

  // One query per source, so a source with big numbers cannot crowd out the rest.
  const lists = await Promise.all(
    SOURCE_NAMES.map(async (source) => {
      let query = db
        .from("stories")
        .select("title, description, url, source, category, popularity")
        .eq("source", source)
        .lte("first_seen_at", cutoff.toISOString());

      query = lastSuccessAt
        ? // Later requests: saved since the last answer, at most 7 days old.
          query.gt("first_seen_at", lastSuccessAt).gte("published_at", daysAgo(7))
        : // First request: published in the last 24 hours.
          query.gte("published_at", daysAgo(1));

      const { data, error } = await query
        .order("popularity", { ascending: false, nullsFirst: false })
        .limit(MAX_CANDIDATES);
      if (error) throw new Error(`reading stories: ${error.message}`);
      return data;
    })
  );

  // Take turns between sources until there are enough.
  const picked = [];
  for (let i = 0; i < MAX_CANDIDATES; i++) {
    for (const list of lists) {
      if (list[i] && picked.length < MAX_CANDIDATES) picked.push(list[i]);
    }
  }
  return picked;
}
