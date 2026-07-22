import { aggregateArticles } from '@/lib/aggregate';
import Dashboard from '@/components/Dashboard';

// Belt-and-suspenders with the per-fetch `revalidate: 86400` in each
// fetcher: this tells Next.js the page itself is also safe to reuse for
// 24 hours before regenerating. All the real API calls happen right
// here, in a Server Component — the keys never reach the browser.
export const revalidate = 86400;

export default async function HomePage() {
  const { articles, mockSources } = await aggregateArticles();

  return <Dashboard initialArticles={articles} mockSources={mockSources} />;
}
