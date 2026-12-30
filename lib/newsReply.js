// The whole "/news" answer: collect, choose, summarize.
import { getCandidates } from "./candidates";
import { collectStories } from "./collector";
import { formatReply } from "./reply";
import { MAX_STORIES, summarizeStories } from "./summarize";
import { getSupabase } from "./supabase";

export async function buildNewsReply() {
  try {
    await collectStories();
  } catch (error) {
    // Older saved stories are still worth sending.
    console.error(`news: collecting failed: ${error.message}`);
  }

  // Taken AFTER collecting, so the newest stories are not sent twice.
  const cutoff = new Date();

  const { data, error } = await getSupabase()
    .from("bot_state")
    .select("last_success_at")
    .eq("id", "me")
    .single();
  if (error) throw new Error(`reading bot_state: ${error.message}`);

  const candidates = await getCandidates({ lastSuccessAt: data.last_success_at, cutoff });
  if (candidates.length === 0) return { text: formatReply([]), cutoff, ai: false };

  try {
    const stories = await summarizeStories(candidates);
    return { text: formatReply(stories), cutoff, ai: true };
  } catch (error) {
    // Only the error type: an API error message could contain request details.
    console.error(`news: AI failed (${error.status || error.name})`);
    const top = [...candidates]
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, MAX_STORIES);
    return { text: formatReply(top, "No summaries this time. Top stories:"), cutoff, ai: false };
  }
}

// Call this only after the reply was really sent.
export async function markDelivered(cutoff) {
  const { error } = await getSupabase()
    .from("bot_state")
    .update({ last_success_at: cutoff.toISOString() })
    .eq("id", "me");
  if (error) throw new Error(`saving last_success_at: ${error.message}`);
}
