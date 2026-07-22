// Realistic sample data used whenever a real API call fails (missing key,
// invalid key, rate limit, or network error). Each source gets its own
// mock set so the dashboard still looks full and believable, and a
// banner tells the user it's sample data.
//
// Every mock article is tagged `isMock: true` so the rest of the app can
// hide sample data from the combined "All sources" view and only show it
// when that specific (keyless-or-failing) source is selected directly.

const CATEGORY_TOPICS = {
  AI: [
    'a new open-weight language model',
    'an AI agent that can browse the web on its own',
    'a breakthrough in multimodal reasoning',
  ],
  // Programming, IT & Cybersecurity, and Game Development intentionally
  // have no sample data — only AI gets placeholder articles while a
  // source is unavailable.
  Programming: [],
  'IT & Cybersecurity': [],
  'Game Development': [],
};

const CATEGORIES = Object.keys(CATEGORY_TOPICS);

function hoursAgoISOString(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function placeholderImage(seed) {
  // Stable, keyless placeholder image service - no API key required and
  // safe to use even with zero network access at render time since the
  // <img onError> fallback below covers the rare case it's unreachable.
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/640/360`;
}

/**
 * Builds mock articles for a given source — 3 sample AI articles only;
 * Programming, IT & Cybersecurity, and Game Development get none (see
 * CATEGORY_TOPICS above).
 *
 * @param {string} sourceName - display name, e.g. "NewsAPI", "GitHub"
 * @param {{ withPopularity?: boolean }} [opts]
 */
export function generateMockArticles(sourceName, opts = {}) {
  const { withPopularity = false } = opts;
  const articles = [];

  CATEGORIES.forEach((category) => {
    const topics = CATEGORY_TOPICS[category];
    topics.forEach((topic, i) => {
      const hoursAgo = 2 + i * 14 + Math.floor(Math.random() * 6); // spread across ~7 days
      const title = `${sourceName} sample: ${capitalize(topic)}`;
      articles.push({
        title,
        description: `A sample ${sourceName} story about ${topic}. This is placeholder content shown because live data wasn't available.`,
        url: '#',
        image: placeholderImage(`${sourceName}-${category}-${i}`),
        publishedAt: hoursAgoISOString(hoursAgo),
        source: sourceName,
        category, // pre-set so mock data always lands in an even spread
        popularityScore: withPopularity ? Math.floor(200 + Math.random() * 15000) : null,
        isMock: true,
      });
    });
  });

  return articles;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
