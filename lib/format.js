/** "3h ago", "2d ago", "just now" - relative to right now. */
export function formatRelativeTime(isoString) {
  const then = new Date(isoString).getTime();
  if (Number.isNaN(then)) return '';

  const diffMs = Date.now() - then;
  const minutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

/** 12400 -> "12.4k", 1200000 -> "1.2M" */
export function formatCompactNumber(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return null;
  if (value < 1000) return `${value}`;
  if (value < 1_000_000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}

/** Turns a raw popularityScore + source into a readable badge string, or null. */
export function formatPopularity(popularityScore, source) {
  const compact = formatCompactNumber(popularityScore);
  if (compact === null) return null;
  if (source === 'GitHub') return `\u2605 ${compact} stars`;
  if (source === 'YouTube') return `\u25B6 ${compact} views`;
  return compact;
}
