import { normalizeArticle } from '../normalizeArticle';
import { generateMockArticles } from './mockData';

const SOURCE_NAME = 'YouTube';

/**
 * Fetches recent tech videos from the YouTube Data API. This needs two
 * calls: `search` to find videos published in the last 7 days, then
 * `videos` to get their real view counts (search alone doesn't return
 * statistics), which becomes popularityScore.
 */
export async function fetchYoutubeArticles(sinceISODate) {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    return { articles: buildMock(), usedMock: true };
  }

  try {
    // YOUTUBE_API_KEY is required here — it authenticates this request to
    // the YouTube Data API's `search` endpoint. Get a free key from the
    // Google Cloud Console (see .env.local.example for the exact steps).
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=technology&type=video&order=date&publishedAfter=${encodeURIComponent(
      sinceISODate
    )}&maxResults=50&key=${apiKey}`;

    const searchRes = await fetch(searchUrl, { next: { revalidate: 86400 } });
    if (!searchRes.ok) {
      return { articles: buildMock(), usedMock: true };
    }

    const searchData = await searchRes.json();
    const items = Array.isArray(searchData.items) ? searchData.items : [];
    const videoIds = items.map((item) => item.id?.videoId).filter(Boolean);

    if (videoIds.length === 0) {
      return { articles: buildMock(), usedMock: true };
    }

    // Second call: same YOUTUBE_API_KEY, used against the `videos`
    // endpoint to pull each video's real view count for popularityScore.
    const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${videoIds.join(
      ','
    )}&key=${apiKey}`;
    const statsRes = await fetch(statsUrl, { next: { revalidate: 86400 } });
    const statsData = statsRes.ok ? await statsRes.json() : { items: [] };

    const viewsById = new Map(
      (statsData.items || []).map((v) => [v.id, Number(v.statistics?.viewCount) || null])
    );

    const articles = items.map((item) => {
      const videoId = item.id?.videoId;
      return normalizeArticle(
        {
          title: item.snippet?.title,
          description: item.snippet?.description,
          url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '#',
          image: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || null,
          publishedAt: item.snippet?.publishedAt,
          popularityScore: videoId ? viewsById.get(videoId) ?? null : null,
        },
        SOURCE_NAME
      );
    });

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
