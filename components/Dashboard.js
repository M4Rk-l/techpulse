'use client';

import { useEffect, useMemo, useState } from 'react';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import ArticleGrid from './ArticleGrid';
import Banner from './Banner';
import { CATEGORY_LIST } from '@/lib/categoryStyles';

const INITIAL_PER_CATEGORY = 12;
const LOAD_MORE_STEP = 12;
const SEARCH_INITIAL = 24;
const SEARCH_STEP = 24;

function defaultVisibleCounts() {
  return CATEGORY_LIST.reduce((acc, cat) => {
    acc[cat] = INITIAL_PER_CATEGORY;
    return acc;
  }, {});
}

function sortArticles(articles, sortBy) {
  const copy = [...articles];
  if (sortBy === 'popular') {
    copy.sort((a, b) => {
      if (a.popularityScore === null) return 1;
      if (b.popularityScore === null) return -1;
      return b.popularityScore - a.popularityScore;
    });
  } else {
    copy.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }
  return copy;
}

export default function Dashboard({ initialArticles, mockSources }) {
  const [selectedSource, setSelectedSource] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCounts, setVisibleCounts] = useState(defaultVisibleCounts);
  const [searchVisibleCount, setSearchVisibleCount] = useState(SEARCH_INITIAL);

  const canSortPopular = selectedSource === 'GitHub' || selectedSource === 'YouTube';

  // "Sort by Popular" only makes sense for sources with a real
  // popularity metric — fall back to Newest automatically otherwise.
  useEffect(() => {
    if (!canSortPopular && sortBy === 'popular') setSortBy('newest');
  }, [canSortPopular, sortBy]);

  // Reset per-category pagination whenever the source filter changes,
  // since the underlying set of articles per category changes too.
  useEffect(() => {
    setVisibleCounts(defaultVisibleCounts());
  }, [selectedSource]);

  const isSearching = searchQuery.trim().length > 0;

  // Global "today" volume per category, for the header's pulse strip.
  // Deliberately independent of the current filters — it's a brand-level
  // signature, not a filtered view.
  const countsLast24h = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const counts = {};
    CATEGORY_LIST.forEach((c) => (counts[c] = 0));
    initialArticles.forEach((a) => {
      if (!a.isMock && new Date(a.publishedAt).getTime() >= cutoff) {
        counts[a.category] = (counts[a.category] || 0) + 1;
      }
    });
    return counts;
  }, [initialArticles]);

  // Search ignores the source/category filters entirely, per spec, and
  // — like the "All" sources view — skips sample/mock data too.
  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    const q = searchQuery.trim().toLowerCase();
    const matches = initialArticles.filter(
      (a) =>
        !a.isMock &&
        (a.title.toLowerCase().includes(q) ||
          (a.description && a.description.toLowerCase().includes(q)))
    );
    return sortArticles(matches, 'newest');
  }, [initialArticles, isSearching, searchQuery]);

  const sourceFiltered = useMemo(() => {
    const base =
      selectedSource === 'All'
        ? initialArticles.filter((a) => !a.isMock)
        : initialArticles.filter((a) => a.source === selectedSource);
    return sortArticles(base, canSortPopular ? sortBy : 'newest');
  }, [initialArticles, selectedSource, sortBy, canSortPopular]);

  const categoryCounts = useMemo(() => {
    const counts = { total: sourceFiltered.length };
    CATEGORY_LIST.forEach((c) => {
      counts[c] = sourceFiltered.filter((a) => a.category === c).length;
    });
    return counts;
  }, [sourceFiltered]);

  const categoryBuckets = useMemo(() => {
    const buckets = {};
    CATEGORY_LIST.forEach((c) => {
      buckets[c] = sourceFiltered.filter((a) => a.category === c);
    });
    return buckets;
  }, [sourceFiltered]);

  function handleLoadMoreCategory(category) {
    setVisibleCounts((prev) => ({ ...prev, [category]: prev[category] + LOAD_MORE_STEP }));
  }

  // The banner only makes sense once you've drilled into a specific
  // source that's actually running on sample data — not on the combined
  // "All" view (which already hides mock data entirely) and not while
  // searching (which also skips mock data).
  const showMockBanner = !isSearching && selectedSource !== 'All' && mockSources.includes(selectedSource);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        selectedSource={selectedSource}
        onSelectSource={setSelectedSource}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        canSortPopular={canSortPopular}
        countsLast24h={countsLast24h}
      />

      <div className="max-w-[1400px] w-full mx-auto px-4 lg:px-6 py-6 flex flex-col lg:flex-row gap-6 flex-1">
        <Sidebar
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          counts={categoryCounts}
        />

        <main className="flex-1 flex flex-col gap-10 min-w-0">
          {isSearching ? (
            <ArticleGrid
              title={`Search results for "${searchQuery.trim()}"`}
              articles={searchResults.slice(0, searchVisibleCount)}
              total={searchResults.length}
              onLoadMore={() => setSearchVisibleCount((n) => n + SEARCH_STEP)}
            />
          ) : selectedCategory === 'All' ? (
            CATEGORY_LIST.map((category) => (
              <ArticleGrid
                key={category}
                title={category}
                category={category}
                articles={categoryBuckets[category].slice(0, visibleCounts[category])}
                total={categoryBuckets[category].length}
                onLoadMore={() => handleLoadMoreCategory(category)}
              />
            ))
          ) : (
            <ArticleGrid
              category={selectedCategory}
              articles={categoryBuckets[selectedCategory].slice(0, visibleCounts[selectedCategory])}
              total={categoryBuckets[selectedCategory].length}
              onLoadMore={() => handleLoadMoreCategory(selectedCategory)}
            />
          )}

          {showMockBanner && <Banner mockSources={[selectedSource]} />}
        </main>
      </div>
    </div>
  );
}
