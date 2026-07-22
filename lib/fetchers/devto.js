import { normalizeArticle } from '../normalizeArticle';
import { generateMockArticles } from './mockData';

const SOURCE_NAME = 'Dev.to';

/**
 * Fetches recent articles from the Dev.to public API. No API key needed
 * at all — this endpoint is fully open.
 */
export async function fetchDevToArticles() {
  try {
    const url = 'https://dev.to/api/articles?per_page=50';

    const res = await fetch(url, { next: { revalidate: 86400 } });

    if (!res.ok) {
      return { articles: buildMock(), usedMock: true };
    }

    const data = await res.json();
    const rawArticles = Array.isArray(data) ? data : [];

    if (rawArticles.length === 0) {
      return { articles: buildMock(), usedMock: true };
    }

    const articles = rawArticles.map((item) =>
      normalizeArticle(
        {
          title: item.title,
          description: item.description,
          url: item.url,
          image: item.cover_image || item.social_image || null,
          publishedAt: item.published_at,
          popularityScore: null, // Dev.to has no popularity metric in our schema
        },
        SOURCE_NAME
      )
    );

    return { articles, usedMock: false };
  } catch (err) {
    return { articles: buildMock(), usedMock: true };
  }
}

function buildMock() {
  return generateMockArticles(SOURCE_NAME, { withPopularity: false }).map((raw) =>
    normalizeArticle(raw, SOURCE_NAME)
  );
}
