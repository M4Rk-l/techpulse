import { fetchNewsApiArticles } from './fetchers/newsapi';
import { fetchGithubArticles } from './fetchers/github';
import { fetchYoutubeArticles } from './fetchers/youtube';
import { fetchDevToArticles } from './fetchers/devto';
import { fetchHackerNewsArticles } from './fetchers/hackernews';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Fetches every source in parallel, keeps only articles published in the
 * last 7 days, and reports which sources had to fall back to mock data
 * (so the UI can show a "showing sample data" banner for those).
 *
 * CACHING: each individual fetcher passes `next: { revalidate: 86400 }`
 * to its `fetch()` calls. That tells Next.js's built-in Data Cache to
 * reuse the response for 24 hours before it's considered stale and
 * re-fetched, instead of hitting the live API on every page load. That's
 * what keeps us comfortably inside NewsAPI/GitHub/YouTube's free-tier
 * rate limits even with many visitors, at the cost of articles being up
 * to ~24h old.
 */
export async function aggregateArticles() {
  const sinceISODate = new Date(Date.now() - SEVEN_DAYS_MS).toISOString();

  const results = await Promise.all([
    fetchNewsApiArticles(sinceISODate),
    fetchGithubArticles(sinceISODate),
    fetchYoutubeArticles(sinceISODate),
    fetchDevToArticles(),
    fetchHackerNewsArticles(sinceISODate),
  ]);

  const cutoffTime = Date.now() - SEVEN_DAYS_MS;
  const mockSources = [];
  let allArticles = [];

  const sourceNames = ['NewsAPI', 'GitHub', 'YouTube', 'Dev.to', 'Hacker News'];

  results.forEach(({ articles, usedMock }, i) => {
    if (usedMock) mockSources.push(sourceNames[i]);
    allArticles = allArticles.concat(articles);
  });

  // Enforce the 7-day window uniformly across every source, regardless
  // of whether that source's own API already filtered by date.
  allArticles = allArticles.filter((article) => {
    const publishedTime = new Date(article.publishedAt).getTime();
    return !Number.isNaN(publishedTime) && publishedTime >= cutoffTime;
  });

  // Newest first by default, everywhere.
  allArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  return { articles: allArticles, mockSources };
}
