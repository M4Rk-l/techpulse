import { normalizeArticle } from '../normalizeArticle';
import { generateMockArticles } from './mockData';

const SOURCE_NAME = 'GitHub';

/**
 * Fetches trending repositories (created in the last 7 days, sorted by
 * stars) from the GitHub Search API. Star count becomes popularityScore.
 */
export async function fetchGithubArticles(sinceISODate) {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return { articles: buildMock(), usedMock: true };
  }

  try {
    const sinceDate = sinceISODate.slice(0, 10); // YYYY-MM-DD
    const url = `https://api.github.com/search/repositories?q=created:>${sinceDate}&sort=stars&order=desc&per_page=50`;

    // GITHUB_TOKEN is required here — it authenticates this request to
    // GitHub's Search API and raises the rate limit well above the
    // unauthenticated tier. Create a free personal access token at
    // https://github.com/settings/tokens (see .env.local.example).
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'techpulse-dashboard',
      },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return { articles: buildMock(), usedMock: true };
    }

    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];

    if (items.length === 0) {
      return { articles: buildMock(), usedMock: true };
    }

    const articles = items.map((repo) =>
      normalizeArticle(
        {
          title: repo.full_name,
          description: repo.description,
          url: repo.html_url,
          image: repo.owner?.avatar_url || null,
          publishedAt: repo.created_at,
          popularityScore: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : null,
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
  return generateMockArticles(SOURCE_NAME, { withPopularity: true }).map((raw) =>
    normalizeArticle(raw, SOURCE_NAME)
  );
}
