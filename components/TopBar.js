'use client';

import PulseStrip from './PulseStrip';

const SOURCES = ['All', 'YouTube', 'GitHub', 'Dev.to', 'Hacker News', 'NewsAPI'];

export default function TopBar({
  selectedSource,
  onSelectSource,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  canSortPopular,
  countsLast24h,
}) {
  return (
    <header className="sticky top-0 z-10 bg-surface1/95 backdrop-blur border-b border-line">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-lg font-bold tracking-tight text-ink-primary hover:opacity-80 transition-opacity"
              aria-label="Scroll to top"
              title="Back to top"
            >
              Tech<span className="text-pulse">Pulse</span>
            </button>
            <PulseStrip countsLast24h={countsLast24h} />
          </div>

          <div className="flex-1 max-w-md">
            <label className="sr-only" htmlFor="techpulse-search">
              Search articles
            </label>
            <input
              id="techpulse-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search all sources & categories..."
              className="w-full rounded-lg bg-surface2 border border-line px-3 py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:border-pulse outline-none"
            />
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <span className="text-xs text-ink-muted font-mono">Sort</span>
            <div className="flex rounded-lg border border-line overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => onSortChange('newest')}
                className={`px-3 py-1.5 ${
                  sortBy === 'newest' ? 'bg-surface3 text-ink-primary' : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Newest
              </button>
              <button
                type="button"
                disabled={!canSortPopular}
                onClick={() => onSortChange('popular')}
                title={
                  canSortPopular
                    ? 'Sort by real popularity data'
                    : 'Only available when a source with real popularity data (YouTube or GitHub) is selected'
                }
                className={`px-3 py-1.5 border-l border-line ${
                  !canSortPopular
                    ? 'text-ink-muted/50 cursor-not-allowed'
                    : sortBy === 'popular'
                    ? 'bg-surface3 text-ink-primary'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                Popular
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1">
          {SOURCES.map((source) => {
            const isSelected = selectedSource === source;
            return (
              <button
                key={source}
                type="button"
                onClick={() => onSelectSource(source)}
                aria-pressed={isSelected}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-pulse text-black'
                    : 'bg-surface2 text-ink-secondary hover:text-ink-primary hover:bg-surface3'
                }`}
              >
                {source}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
