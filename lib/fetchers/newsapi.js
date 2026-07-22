import { normalizeArticle } from '../normalizeArticle';
import { generateMockArticles } from './mockData';

const SOURCE_NAME = 'NewsAPI';

/**
 * Fetches general tech news from NewsAPI.org.
 *
 * Returns { articles, usedMock } — usedMock is true whenever we had to
 * fall back to sample data (missing key, invalid key, rate limit, or
 * any network error), so the UI can show the "sample data" banner.
 */
export async function fetchNewsApiArticles(sinceISODate) {
  const apiKey = process.env.NEWSAPI_KEY;

  if (!apiKey) {
    return { articles: buildMock(), usedMock: true };
  }

  try {
    // NEWSAPI_KEY is required here — it authenticates this request to
    // NewsAPI.org's /everything endpoint. Get a free key at
    // https://newsapi.org/register (see .env.local.example).
    const url = `https://newsapi.org/v2/everything?q=technology&language=en&sortBy=publishedAt&from=${encodeURIComponent(
      sinceISODate
    )}&pageSize=50&apiKey=${apiKey}`;

    const res = await fetch(url, {
      // Cache this source's response for 24 hours (see lib/aggregate.js
      // for the full explanation of why).
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return { articles: buildMock(), usedMock: true };
    }

    const data = await res.json();
    const rawArticles = Array.isArray(data.articles) ? data.articles : [];

    if (rawArticles.length === 0) {
      return { articles: buildMock(), usedMock: true };
    }

    const articles = rawArticles.map((item) =>
      normalizeArticle(
        {
          title: item.title,
          description: item.description,
          url: item.url,
          image: item.urlToImage,
          publishedAt: item.publishedAt,
          popularityScore: null, // NewsAPI has no real popularity metric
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
