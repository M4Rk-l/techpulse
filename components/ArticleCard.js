'use client';

import { formatRelativeTime, formatPopularity } from '@/lib/format';
import { CATEGORY_STYLES } from '@/lib/categoryStyles';

const FALLBACK_IMAGE =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#181C25"/>
      <text x="320" y="188" font-family="sans-serif" font-size="20" fill="#5C6577" text-anchor="middle">Image unavailable</text>
    </svg>`
  );

export default function ArticleCard({ article }) {
  const style = CATEGORY_STYLES[article.category];
  const popularity = formatPopularity(article.popularityScore, article.source);
  // Hacker News images are small square favicons, not real thumbnails —
  // stretching/cropping them to fill a 16:9 box looks blurry and odd, so
  // they get shown centered at their natural size on a neutral surface.
  const isFavicon = article.source === 'Hacker News' && !article.isMock && !!article.image;

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col rounded-xl overflow-hidden bg-surface2 border border-line hover:border-pulse/40 hover:bg-surface3 transition-colors shadow-card"
    >
      <div className="relative aspect-video bg-surface3 overflow-hidden">
        {isFavicon ? (
          <div className="w-full h-full flex items-center justify-center gap-2 bg-surface3">
            <img
              src={article.image}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              alt=""
              loading="lazy"
              className="h-10 w-10 rounded-md object-contain"
            />
            <span className="text-sm text-ink-muted font-mono">Hacker News</span>
          </div>
        ) : (
          <img
            src={article.image || FALLBACK_IMAGE}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        )}
        <span
          className={`absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 backdrop-blur px-2 py-1 text-xs font-mono ${style?.text || 'text-ink-secondary'}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${style?.dot || 'bg-ink-muted'}`} />
          {style?.short || article.category}
        </span>
      </div>

      <div className="flex flex-col gap-2 p-4 flex-1">
        <h3 className="text-sm font-semibold leading-snug text-ink-primary line-clamp-2">
          {article.title}
        </h3>

        {article.description && (
          <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between text-xs font-mono text-ink-muted">
          <span>{article.source}</span>
          <span className="flex items-center gap-2">
            {popularity && <span className="text-pulse">{popularity}</span>}
            <span>{formatRelativeTime(article.publishedAt)}</span>
          </span>
        </div>
      </div>
    </a>
  );
}
