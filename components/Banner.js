'use client';

import { useState } from 'react';

export default function Banner({ mockSources }) {
  const [dismissed, setDismissed] = useState(false);

  if (mockSources.length === 0 || dismissed) return null;

  const sourceName = mockSources[0];

  return (
    <div className="flex items-center gap-3 rounded-xl border border-pulse/30 bg-pulse-soft px-4 py-3 text-sm">
      <span className="text-pulse font-semibold shrink-0">Showing sample data</span>
      <p className="text-ink-secondary flex-1">
        These {sourceName} articles are placeholders. Add your API key to see live ones — check{' '}
        <code className="text-ink-primary">.env.local.example</code> and the README's
        &ldquo;Getting Your API Keys&rdquo; section.
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
        className="text-ink-muted hover:text-ink-primary shrink-0"
      >
        Dismiss
      </button>
    </div>
  );
}
