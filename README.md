# TechPulse

A personal tech news dashboard. It pulls in articles, videos, and repos
from 5 different sources published in the last 7 days, automatically
sorts everything into 4 categories, and shows it all in a dark,
YouTube-style card layout you can filter, sort, and search.

Built with Next.js (App Router), React, Tailwind CSS, and plain
JavaScript (no TypeScript).

**Live site:** https://techpulse-drab-two.vercel.app/

**Telegram bot:** send `/news` and get a short summary of the big tech news
since you last asked (see [Telegram bot](#telegram-bot)).

## Contents

- [Features](#features)
- [Getting started](#getting-started)
- [Getting your API keys](#getting-your-api-keys)
- [Database (Supabase)](#database-supabase)
- [How it works under the hood](#how-it-works-under-the-hood)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Features

- **5 sources:** NewsAPI, GitHub (most-starred repos created in the last
  7 days), YouTube, Dev.to and Hacker News
- **Auto-categorization:** every item is tagged AI / Programming / IT &
  Cybersecurity / Game Development by scanning its title and description
  for keywords. Nothing is tagged by hand
- **Filter by source and category** at the same time, from the top bar
  and sidebar
- **Search** titles and descriptions across every source and category,
  regardless of your current filters
- **Sort by Popular** (GitHub stars or YouTube views) when you've filtered
  to one of those two sources; otherwise it's always Newest first. The
  sort buttons show on wide screens only
- **Load more:** each category starts with 12 items (search starts with 24)
- **Pulse strip:** four small bars in the header compare how many stories
  each category got in the last 24 hours
- **Works with no setup:** if a key is missing or an API call fails, that
  source shows a few sample AI articles and a banner saying so

## Getting started

You need [Node.js](https://nodejs.org) 22 or newer and Git.

```bash
git clone https://github.com/M4Rk-l/techpulse.git
cd techpulse
npm install
npm run dev
```

Then open http://localhost:3000. Dev.to and Hacker News work right away.
The other sources show sample data until you add their keys.

| Command | What it does |
|---|---|
| `npm run dev` | Start the app for development |
| `npm run build` | Build the production version |
| `npm start` | Run the built version |
| `npm run db:test` | Check the database connection |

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
   for the free "Developer" plan. That plan is for development only, so
   don't add this key to the live site.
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

### Keys on the live site

`.env.local` stays on your computer. For the deployed site, add the same
names in Vercel under **Environment Variables**, then redeploy.

---

## Database (Supabase)

The news bot stores stories in a free
[Supabase](https://supabase.com) database. The dashboard does not need it yet.

1. Create a free Supabase project.
2. Open the **SQL Editor**, paste in `supabase/schema.sql` and run it once.
3. In `.env.local`, set `SUPABASE_URL` (your project URL) and
   `SUPABASE_SECRET_KEY` (**Settings > API Keys**, starts with `sb_secret_`).
4. Run `npm run db:test`. It should end with `Database test passed.`

The secret key can read and change the whole database. Use it on the server
only, and never prefix it with `NEXT_PUBLIC_`.

---

## The news collector

`lib/collector.js` saves popular stories from the last 7 days into the
database: Hacker News stories with more than 50 points, and Dev.to's top 100
articles. It never saves sample data, running it again creates no duplicates,
and it deletes stories older than 30 days.

Vercel runs it once a day (see `vercel.json`) by calling
`/api/cron/collect`. The call must carry `CRON_SECRET`, otherwise the answer
is `401 Unauthorized`. Set `CRON_SECRET` to a long random string in Vercel.

To run it on your computer, set `CRON_SECRET` in `.env.local`, start
`npm run dev`, and in a second terminal run:

```bash
node --env-file=.env.local -e "fetch('http://localhost:3000/api/cron/collect',{headers:{authorization:'Bearer '+process.env.CRON_SECRET}}).then(r=>r.text()).then(console.log)"
```

---

## The news summary (AI)

The reply picks stories you have not received yet: from the last 24 hours the
first time, then everything saved since the previous reply, never older than
7 days. Gemini chooses up to 5 and summarizes them. If nothing is big, it says
so. Only public headlines are sent to Google.

1. Create a free key at https://aistudio.google.com/apikey.
2. In `.env.local` set `GEMINI_API_KEY`, `GEMINI_MODEL` and
   `GEMINI_FALLBACK_MODEL` (see `.env.local.example`). If both models fail,
   you get the top 5 titles and links.
3. Run `npm run dev` and open http://localhost:3000/api/preview to read the
   reply. Add `?send=1` to mark it as sent, so it is not repeated. This page
   does not exist on the live site.

---

## Telegram bot

Send `/news` (or `news`) and the bot collects the newest stories and replies
with up to 5 you have not received yet. Any other text gets a short help line.
It answers one account only, in a private chat, and never messages first.

1. Create a bot with the official **@BotFather** and turn off groups
   (`/setjoingroups`).
2. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` in `.env.local`.
3. Send `/start` to your bot, run `npm run telegram -- id`, and set
   `TELEGRAM_ALLOWED_USER_ID`.
4. Add the three values in Vercel and deploy.
5. Run `npm run telegram -- webhook https://your-site.vercel.app`.
6. Run `npm run telegram -- commands` to add `/news` to the bot's menu.

The live site also needs the Supabase and Gemini variables. Bot chats are not
end-to-end encrypted, so don't send the bot anything private.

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
- **Sample data:** when a source is unavailable, its fetcher in
  `lib/fetchers/` returns 3 sample **AI** articles made by `mockData.js`.
  The other categories get none.
  - Sample data is hidden from the "All" view and from search. It only
    shows when you filter to that specific source.
  - `components/Banner.js` then appears under the articles and says it's
    sample data.
- **Hacker News images:** the HN API itself returns no article images,
  so each story shows the linked site's favicon instead (via a free,
  keyless favicon lookup), shown at its natural size rather than
  stretched.
- **Browser tab icon:** `app/icon.svg` — Next.js picks this up
  automatically, no extra config needed.

## Project structure

```
app/
  layout.js            root layout, loads global styles
  page.js              Server Component: fetches everything, renders <Dashboard>
  globals.css          Tailwind and a few custom styles
  api/cron/collect/    the daily collector job
  api/preview/         shows the reply text (development only)
  api/bot/webhook/     receives Telegram messages
  icon.svg             browser tab icon
lib/
  aggregate.js         fetches all 5 sources in parallel, keeps the last 7 days
  normalizeArticle.js  gives every article the same shape
  categorize.js        keyword-based categorizer
  categoryStyles.js    category colors
  format.js            "3h ago" and "12.4k" formatting
  supabase.js          server-only database client
  collector.js         saves popular stories to the database
  candidates.js        picks the stories not sent yet
  summarize.js         asks Gemini to choose and summarize
  reply.js             builds the message text
  newsReply.js         collect, choose, summarize
  telegram.js          calls the Telegram Bot API
  fetchers/
    newsapi.js, github.js, youtube.js, devto.js, hackernews.js
    mockData.js        sample-data generator
components/
  Dashboard.js         filtering, sorting and "Load more" state
  TopBar.js            source filter, search and sort
  PulseStrip.js        the four bars in the header
  Sidebar.js           category filter
  ArticleGrid.js       a titled grid of cards
  ArticleCard.js       one article, video or repo
  Banner.js            "showing sample data" message
scripts/
  db-test.mjs          database connection test
  telegram-setup.mjs   shows your user ID and sets the webhook
supabase/
  schema.sql           creates the database tables
```

## A note on "Sort by Popular"

Only GitHub (stars) and YouTube (views) have a *real* popularity number
in this app's data model — NewsAPI, Dev.to, and Hacker News don't. So
the Popular sort option is only enabled once you've filtered the top
bar down to exactly GitHub or exactly YouTube; otherwise the dashboard
always sorts by Newest.

## Troubleshooting

| Problem | What to do |
|---|---|
| A source shows sample articles | Check its key in `.env.local`, then restart `npm run dev` |
| New articles don't appear | Sources are cached for 24 hours |
| `SUPABASE_URL or SUPABASE_SECRET_KEY is not set` | Add both to `.env.local` (not `.env`) and save the file |
| The database test fails on the first step | Check that you ran `supabase/schema.sql`, and that the project isn't paused |
