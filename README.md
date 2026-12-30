# TechPulse

A personal tech news dashboard. It pulls in articles, videos, and repos
from 5 different sources published in the last 7 days, automatically
sorts everything into 4 categories, and shows it all in a dark,
YouTube-style card layout you can filter, sort, and search.

Built with Next.js (App Router), React, Tailwind CSS, and plain
JavaScript (no TypeScript).

## Features

- **5 sources:** NewsAPI, GitHub (trending repos), YouTube, Dev.to, Hacker News
- **Auto-categorization:** every item is tagged AI / Programming / IT &
  Cybersecurity / Game Development by scanning its title & description
  for keywords — nothing is manually tagged
- **Filter by source and category** at the same time, from the top bar
  and sidebar
- **Search** across every source and category at once, regardless of
  your current filters
- **Sort by Popular** (real GitHub stars / YouTube views) when you've
  filtered down to exactly one of those two sources; otherwise it's
  always Newest first
- **"Load more" pagination**, 10-12 items per category to start
- **Works even with zero setup:** if a key is missing or an API call
  fails, that source automatically falls back to realistic sample data
  and a banner tells you so

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000. It'll work immediately, using sample
data for any source you haven't added a key for yet.

When you're ready to see real, live articles instead of samples, keep
reading below.

---

## Getting Your API Keys

You don't need to understand this section to run the app — it'll show
you sample data until you do. But when you're ready for real content,
here's what to do, explained for someone who's never worked with an
API before.

### What's an API key, actually?

An API key is like a password that identifies *your* app to a service
(like NewsAPI or YouTube), so they know who's asking for data and can
keep track of how much you're using. Some services are free but still
want a key so they can enforce a "fair use" limit.

### Where does it go?

1. In this project's folder, make a copy of the file `.env.local.example`
   and rename the copy to exactly `.env.local`.
2. Open `.env.local` and paste each key after its matching `=` sign, for
   example:
   ```
   NEWSAPI_KEY=abcd1234yourrealkeyhere
   ```
3. Save the file, then restart `npm run dev` if it was already running.

**Important:** `.env.local` is already listed in `.gitignore`, which
means Git will never track or commit it. That's intentional — API keys
are secrets, and they should never end up in a public repository
(like on GitHub) or anywhere else other people could see them.

### 1. NewsAPI (free key)

1. Go to https://newsapi.org/register
2. Fill in your email and create a password — no credit card required
   for the free "Developer" plan.
3. After signing up, your API key is shown right on your account page
   (also emailed to you).
4. Copy it into `.env.local` as `NEWSAPI_KEY=...`

### 2. GitHub personal access token (free)

1. Go to https://github.com/settings/tokens (log into GitHub first if
   you need to).
2. Click **Generate new token** → **Generate new token (classic)**.
3. Give it any name you like (e.g. "TechPulse"), leave the scopes/
   checkboxes unchecked — this project only needs read access to public
   data — and set an expiration date you're comfortable with.
4. Click **Generate token** at the bottom, then **copy the token
   immediately** — GitHub only shows it to you once.
5. Paste it into `.env.local` as `GITHUB_TOKEN=...`

### 3. YouTube Data API key (free, via Google Cloud)

This one has a few more steps, but it's still free:

1. Go to https://console.cloud.google.com/apis/library/youtube.googleapis.com
2. Sign in with any Google account. If prompted, create a new project
   (any name is fine — e.g. "TechPulse").
3. Click **Enable** to turn on the YouTube Data API v3 for that project.
4. In the left sidebar, go to **Credentials** → **Create Credentials**
   → **API key**.
5. Copy the key that's generated and paste it into `.env.local` as
   `YOUTUBE_API_KEY=...`

Google's free tier includes a generous daily quota, more than enough
for a personal dashboard like this one.

### Dev.to & Hacker News

Nothing to do here — both of these are free, public APIs and need no
key at all. They'll work the moment you run the app.

---

## Database (Supabase)

The news bot (still being built) stores stories in a free
[Supabase](https://supabase.com) database. The dashboard does not need it yet.

1. Create a free Supabase project.
2. Open the **SQL Editor**, paste in `supabase/schema.sql` and run it once.
3. In `.env.local`, set `SUPABASE_URL` (your project URL) and
   `SUPABASE_SECRET_KEY` (**Settings > API Keys**, starts with `sb_secret_`).
4. Run `npm run db:test`. It should end with `Database test passed.`

The secret key can read and change the whole database. Use it on the server
only, and never prefix it with `NEXT_PUBLIC_`.

---

## How it works under the hood

- **All API calls happen on the server** (inside a Next.js Server
  Component / during data fetching), never in the browser — so your
  keys are never exposed in the network tab or shipped to the client.
- **Caching:** every source is cached for 24 hours using Next.js's
  built-in fetch cache (`next: { revalidate: 86400 }`), so the app
  stays well within each free-tier rate limit even with regular use.
- **Categorization:** see `lib/categorize.js` for the keyword map that
  assigns every article to AI / Programming / IT & Cybersecurity / Game
  Development, falling back to Programming if nothing matches.
- **Schema enforcement:** since this project is plain JavaScript (no
  TypeScript), `lib/normalizeArticle.js` is a runtime helper that every
  article passes through, guaranteeing the same shape everywhere:
  `title`, `description`, `url`, `image`, `publishedAt`, `source`,
  `category`, `popularityScore` (plus an internal `isMock` flag).
- **Mock fallback:** `lib/fetchers/mockData.js` generates sample
  articles per category whenever a real source is unavailable
  (`lib/fetchers/*.js` each catch their own failures and fall back
  independently) — 3 for AI, up to 10 for the other categories.
  - Sample data is **hidden from the combined "All" sources view and
    from search** — it only shows up once you filter the top bar down
    to that specific source.
  - `components/Banner.js` then appears right under that source's
    article grid, telling you it's sample data and how to add a real
    key. It won't appear anywhere else.
- **Hacker News images:** the HN API itself returns no article images,
  so each story shows the linked site's favicon instead (via a free,
  keyless favicon lookup), shown at its natural size rather than
  stretched.
- **Browser tab icon:** `app/icon.svg` — Next.js picks this up
  automatically, no extra config needed.

## Project structure

```
app/
  layout.js          root layout, loads global styles
  page.js             Server Component: fetches everything, then renders <Dashboard>
  globals.css          Tailwind + a couple of small custom styles
lib/
  aggregate.js         fetches all 5 sources in parallel, applies the 7-day window
  normalizeArticle.js   runtime schema enforcement
  categorize.js         keyword-based auto-categorizer
  categoryStyles.js     category -> Tailwind color mapping
  format.js             relative-time / number formatting helpers
  fetchers/
    newsapi.js, github.js, youtube.js, devto.js, hackernews.js
    mockData.js          shared sample-data generator
components/
  Dashboard.js          client component: all filtering/sorting/pagination state
  TopBar.js             source filter + search + sort control + pulse strip
  Sidebar.js            category filter
  ArticleGrid.js         a titled grid of cards + "Load more"
  ArticleCard.js         a single article/video/repo card
  Banner.js              "showing sample data" banner
  PulseStrip.js          the small live-looking bar chart in the header
```

## A note on "Sort by Popular"

Only GitHub (stars) and YouTube (views) have a *real* popularity number
in this app's data model — NewsAPI, Dev.to, and Hacker News don't. So
the Popular sort option is only enabled once you've filtered the top
bar down to exactly GitHub or exactly YouTube; otherwise the dashboard
always sorts by Newest.
