'use client';

import ArticleCard from './ArticleCard';
import { CATEGORY_STYLES } from '@/lib/categoryStyles';

export default function ArticleGrid({ title, category, articles, total, onLoadMore }) {
  const style = category ? CATEGORY_STYLES[category] : null;
  const hasMore = articles.length < total;

  return (
    <section className="flex flex-col gap-4">
      {title && (
        <div className="flex items-center gap-2">
          {style && <span className={`h-2 w-2 rounded-full ${style.dot}`} />}
          <h2 className="text-base font-semibold text-ink-primary tracking-tight">{title}</h2>
          <span className="text-xs font-mono text-ink-muted">{total}</span>
        </div>
      )}

      {articles.length === 0 ? (
        <p className="text-sm text-ink-secondary py-6">
          Nothing here yet. Try a different source or check back later.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {articles.map((article, i) => (
            <ArticleCard key={`${article.source}-${article.url}-${i}`} article={article} />
          ))}
        </div>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={onLoadMore}
          className="self-center mt-2 rounded-full border border-line px-5 py-2 text-sm text-ink-primary hover:border-pulse hover:text-pulse transition-colors"
        >
          Load more
        </button>
      )}
    </section>
  );
}
