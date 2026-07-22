import { normalizeArticle } from '../normalizeArticle';
import { generateMockArticles } from './mockData';

const SOURCE_NAME = 'Hacker News';

/**
 * Fetches recent stories from Hacker News via the Algolia Search API
 * (hn.algolia.com). This is a free, public, keyless API.
 */
export async function fetchHackerNewsArticles(sinceISODate) {
  try {
    const sinceUnix = Math.floor(new Date(sinceISODate).getTime() / 1000);
    const url = `https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=created_at_i>${sinceUnix}&hitsPerPage=50`;

    const res = await fetch(url, { next: { revalidate: 86400 } });

    if (!res.ok) {
      return { articles: buildMock(), usedMock: true };
    }

    const data = await res.json();
    const hits = Array.isArray(data.hits) ? data.hits : [];

    if (hits.length === 0) {
      return { articles: buildMock(), usedMock: true };
    }

    const articles = hits
      .filter((hit) => hit.url) // skip Ask/Show HN text-only posts with no link
      .map((hit) =>
        normalizeArticle(
          {
            title: hit.title,
            description: null, // Algolia's HN API doesn't return a summary
            url: hit.url,
            // The HN API itself never returns article images. Since every
            // story links out to an external site, we show that site's
            // favicon instead of a blank/broken image — free, keyless,
            // and always at least somewhat relevant to the story.
            image: faviconFor(hit.url),
            publishedAt: hit.created_at,
            popularityScore: null, // HN has no popularity metric in our schema
          },
          SOURCE_NAME
        )
      );

    return { articles, usedMock: articles.length === 0 };
  } catch (err) {
    return { articles: buildMock(), usedMock: true };
  }
}

/** Builds a small favicon image URL for the story's source domain, or null. */
function faviconFor(articleUrl) {
  try {
    const { hostname } = new URL(articleUrl);
    return `https://www.google.com/s2/favicons?sz=128&domain=${hostname}`;
  } catch {
    return null;
  }
}

function buildMock() {
  return generateMockArticles(SOURCE_NAME, { withPopularity: false }).map((raw) =>
    normalizeArticle(raw, SOURCE_NAME)
  );
}
