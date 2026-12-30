// Gathers popular stories and saves them in the "stories" table.
//
// Unlike the dashboard's fetchers, this never caches and never falls back to
// sample data: a source that fails simply gives an empty list.
import { normalizeArticle } from "./normalizeArticle";
import { getSupabase } from "./supabase";

const DAY_MS = 24 * 60 * 60 * 1000;
const COLLECT_DAYS = 7; // how far back to look
const KEEP_DAYS = 30; // older stories are deleted
const MIN_HN_POINTS = 50; // below this a Hacker News story is not "big"

async function getJson(url) {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`the server answered ${res.status}`);
  return res.json();
}

// Turns one raw story into a database row, or null if it is unusable.
// Checked here because normalizeArticle would fill in a fake link or date.
function toRow(raw, source) {
  if (!raw.title || !/^https?:\/\//.test(raw.url || "")) return null;
  if (Number.isNaN(Date.parse(raw.publishedAt))) return null;

  const article = normalizeArticle(raw, source);
  return {
    url: article.url,
    title: article.title,
    description: article.description,
    source: article.source,
    category: article.category,
    popularity: article.popularityScore,
    published_at: article.publishedAt,
  };
}

async function fetchHackerNews() {
  const since = Math.floor((Date.now() - COLLECT_DAYS * DAY_MS) / 1000);
  const params = new URLSearchParams({
    tags: "story",
    numericFilters: `created_at_i>${since},points>${MIN_HN_POINTS}`,
    hitsPerPage: "1000",
  });
  const data = await getJson(`https://hn.algolia.com/api/v1/search?${params}`);

  return data.hits.map((hit) =>
    toRow(
      { title: hit.title, url: hit.url, publishedAt: hit.created_at, popularityScore: hit.points },
      "Hacker News"
    )
  );
}

async function fetchDevTo() {
  // "top=7" means the most popular articles of the last 7 days.
  const data = await getJson(`https://dev.to/api/articles?top=${COLLECT_DAYS}&per_page=100`);

  return data.map((item) =>
    toRow(
      {
        title: item.title,
        description: item.description,
        url: item.url,
        publishedAt: item.published_at,
        popularityScore: item.positive_reactions_count,
      },
      "Dev.to"
    )
  );
}

const SOURCES = { "Hacker News": fetchHackerNews, "Dev.to": fetchDevTo };
export const SOURCE_NAMES = Object.keys(SOURCES);

export async function collectStories() {
  const found = {};
  const failed = [];

  // Sources run side by side, and one failing does not stop the others.
  const lists = await Promise.all(
    Object.entries(SOURCES).map(async ([name, fetchSource]) => {
      try {
        const rows = (await fetchSource()).filter(Boolean);
        found[name] = rows.length;
        return rows;
      } catch (error) {
        console.error(`collector: ${name} failed: ${error.message}`);
        failed.push(name);
        return [];
      }
    })
  );

  // The same link twice in one upsert is a database error, so keep one.
  const rows = [...new Map(lists.flat().map((row) => [row.url, row])).values()];
  const db = getSupabase();

  if (rows.length > 0) {
    // "first_seen_at" is not sent, so an existing story keeps its old value.
    const { error } = await db.from("stories").upsert(rows, { onConflict: "url" });
    if (error) throw new Error(`saving stories: ${error.message}`);
  }

  const oldest = new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString();
  const { error } = await db.from("stories").delete().lt("published_at", oldest);
  if (error) throw new Error(`deleting old stories: ${error.message}`);

  return { saved: rows.length, found, failed };
}
