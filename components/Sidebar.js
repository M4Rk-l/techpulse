'use client';

import { CATEGORY_LIST, CATEGORY_STYLES } from '@/lib/categoryStyles';

export default function Sidebar({ selectedCategory, onSelectCategory, counts }) {
  const items = ['All', ...CATEGORY_LIST];

  return (
    <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible lg:w-56 shrink-0 lg:pr-4 lg:border-r lg:border-line">
      {items.map((item) => {
        const isSelected = selectedCategory === item;
        const style = item !== 'All' ? CATEGORY_STYLES[item] : null;
        const count = item === 'All' ? counts.total : counts[item] || 0;

        return (
          <button
            key={item}
            type="button"
            onClick={() => onSelectCategory(item)}
            aria-pressed={isSelected}
            className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm text-left transition-colors shrink-0 ${
              isSelected
                ? 'bg-surface2 text-ink-primary'
                : 'text-ink-secondary hover:bg-surface1 hover:text-ink-primary'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${style ? style.dot : 'bg-pulse'}`}
            />
            <span className="flex-1">{item}</span>
            <span className="text-xs font-mono text-ink-muted">{count}</span>
          </button>
        );
      })}
    </nav>
  );
}
