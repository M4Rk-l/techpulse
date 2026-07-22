import { categorize, CATEGORIES } from './categorize';

const VALID_CATEGORIES = new Set(Object.values(CATEGORIES));

/**
 * Every article flowing through TechPulse — real or mock, from any of the
 * 5 sources — is passed through this function so the rest of the app can
 * always rely on the exact same shape:
 *
 *   title: string
 *   description: string | null
 *   url: string
 *   image: string | null
 *   publishedAt: ISO 8601 string
 *   source: string
 *   category: 'AI' | 'Programming' | 'IT & Cybersecurity' | 'Game Development'
 *   popularityScore: number | null
 *   isMock: boolean (internal flag — true for sample/placeholder data)
 *
 * Since this project is plain JS (no TypeScript), this runtime helper —
 * not a compile-time type — is what actually guarantees the shape.
 */
export function normalizeArticle(raw, sourceName) {
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled';

  const description =
    typeof raw.description === 'string' && raw.description.trim()
      ? raw.description.trim()
      : null;

  const url = typeof raw.url === 'string' && raw.url ? raw.url : '#';

  const image = typeof raw.image === 'string' && raw.image ? raw.image : null;

  // Fall back to "now" if a source gives us a missing/invalid date, so a
  // single bad record can never crash sorting or the 7-day filter.
  const parsedDate = raw.publishedAt ? new Date(raw.publishedAt) : new Date();
  const publishedAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString()
    : parsedDate.toISOString();

  const popularityScore =
    typeof raw.popularityScore === 'number' && !Number.isNaN(raw.popularityScore)
      ? raw.popularityScore
      : null;

  return {
    title,
    description,
    url,
    image,
    publishedAt,
    source: sourceName,
    // Mock data is pre-assigned an even spread across categories; real
    // data always goes through the keyword categorizer.
    category: VALID_CATEGORIES.has(raw.category) ? raw.category : categorize(title, description || ''),
    popularityScore,
    isMock: raw.isMock === true,
  };
}
