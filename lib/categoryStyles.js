import { CATEGORIES } from './categorize';

// Literal Tailwind class strings only (see tailwind.config.mjs content
// scanning note) — never build these with template literals.
export const CATEGORY_STYLES = {
  [CATEGORIES.AI]: {
    dot: 'bg-cat-ai',
    text: 'text-cat-ai',
    ring: 'ring-cat-ai',
    short: 'AI',
  },
  [CATEGORIES.PROGRAMMING]: {
    dot: 'bg-cat-programming',
    text: 'text-cat-programming',
    ring: 'ring-cat-programming',
    short: 'Code',
  },
  [CATEGORIES.SECURITY]: {
    dot: 'bg-cat-security',
    text: 'text-cat-security',
    ring: 'ring-cat-security',
    short: 'Security',
  },
  [CATEGORIES.GAMEDEV]: {
    dot: 'bg-cat-gamedev',
    text: 'text-cat-gamedev',
    ring: 'ring-cat-gamedev',
    short: 'GameDev',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);
