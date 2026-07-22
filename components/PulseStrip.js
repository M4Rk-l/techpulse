'use client';

import { CATEGORY_LIST, CATEGORY_STYLES } from '@/lib/categoryStyles';

// The brand's signature element: a slim, four-bar "pulse" reading of how
// much fresh (last 24h) content each category has right now. It's the
// same 4 colors used on every card and in the sidebar, so it works as a
// live-feeling flourish AND a functional legend, not pure decoration.
export default function PulseStrip({ countsLast24h }) {
  const max = Math.max(1, ...CATEGORY_LIST.map((c) => countsLast24h[c] || 0));

  return (
    <div
      className="flex items-end gap-1 h-8"
      role="img"
      aria-label="Relative volume of fresh articles per category in the last 24 hours"
    >
      {CATEGORY_LIST.map((category, i) => {
        const value = countsLast24h[category] || 0;
        const heightPct = Math.max(18, Math.round((value / max) * 100));
        const style = CATEGORY_STYLES[category];
        return (
          <span
            key={category}
            title={`${category}: ${value} in the last 24h`}
            className={`pulse-bar w-1.5 rounded-full ${style.dot}`}
            style={{
              height: `${heightPct}%`,
              animationDelay: `${i * 0.15}s`,
            }}
          />
        );
      })}
    </div>
  );
}
