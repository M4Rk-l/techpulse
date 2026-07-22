// Auto-tags an article into one of the 4 TechPulse categories by scanning
// its title + description for keywords. Articles are NOT manually tagged
// by any source, so this is the single source of truth for category
// assignment across the whole app.

export const CATEGORIES = {
  AI: 'AI',
  PROGRAMMING: 'Programming',
  SECURITY: 'IT & Cybersecurity',
  GAMEDEV: 'Game Development',
};

// Order matters: first matching category wins. Security and Game Dev
// keywords are checked before the broader AI/Programming buckets so that,
// e.g., "AI-powered malware" still lands in Security.
const KEYWORD_MAP = [
  {
    category: CATEGORIES.SECURITY,
    keywords: [
      'hack',
      'hacker',
      'breach',
      'vulnerability',
      'vulnerabilities',
      'exploit',
      'malware',
      'ransomware',
      'phishing',
      'cyberattack',
      'cyber attack',
      'cve-',
      'zero-day',
      'zero day',
      'ddos',
      'firewall',
      'encryption',
      'data leak',
      'security flaw',
      'pentest',
      'penetration test',
    ],
  },
  {
    category: CATEGORIES.GAMEDEV,
    keywords: [
      'unity',
      'unreal',
      'godot',
      'game dev',
      'gamedev',
      'game engine',
      'indie game',
      'video game',
      'playstation',
      'xbox',
      'nintendo',
      'steam',
      'shader',
      'game jam',
    ],
  },
  {
    category: CATEGORIES.AI,
    keywords: [
      'artificial intelligence',
      ' ai ',
      'ai-',
      'llm',
      'large language model',
      'neural network',
      'machine learning',
      'deep learning',
      'chatbot',
      'generative ai',
      'openai',
      'anthropic',
      'gpt',
      'claude',
      'gemini',
      'diffusion model',
      'transformer model',
    ],
  },
  {
    category: CATEGORIES.PROGRAMMING,
    keywords: [
      'javascript',
      'typescript',
      'python',
      'react',
      'node.js',
      'nodejs',
      'framework',
      'open source',
      'github',
      'api',
      'developer',
      'programming',
      'coding',
      'software engineer',
      'database',
      'devops',
      'compiler',
      'library',
    ],
  },
];

/**
 * Returns the best-matching category for a piece of text, or null if
 * nothing in the KEYWORD_MAP matched.
 */
function matchCategory(text) {
  const haystack = ` ${text.toLowerCase()} `;
  for (const { category, keywords } of KEYWORD_MAP) {
    if (keywords.some((keyword) => haystack.includes(keyword))) {
      return category;
    }
  }
  return null;
}

/**
 * Assigns exactly one of the 4 TechPulse categories to an article,
 * based on its title and description. Falls back to "Programming"
 * if nothing matches, per the spec's "everything else tech-related"
 * default.
 */
export function categorize(title = '', description = '') {
  return (
    matchCategory(title) ||
    matchCategory(description || '') ||
    CATEGORIES.PROGRAMMING
  );
}
