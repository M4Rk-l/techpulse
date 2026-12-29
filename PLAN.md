# Plan: Telegram news bot

## Behavior
- The developer sends `/news` or `news` to the bot on Telegram. The bot answers in English.
- First request: stories from the last 24 hours.
- Later requests: stories since the last successful request.
- Never more than 7 days back.
- Up to 5 stories, each with a title, one or two sentences and a link.
- Topics: major launches, industry shocks (acquisitions, breaches, outages, layoffs) and what developers are talking about. AI and MERN/web rank higher.
- If nothing is big, say so. Never pad the list.
- `/start` and any other text get a short help line.
- The bot never messages first.
- Only the developer's own Telegram account gets an answer, and only in a private chat. Everyone else gets nothing.

## Flow
1. Telegram sends the message to `app/api/bot/webhook/route.js`.
2. The route checks the secret in the `X-Telegram-Bot-Api-Secret-Token` header, then the sender's user ID, then the `update_id`. It returns 200 quickly and continues with `after()` from `next/server`.
3. It shows "typing" in the chat and runs the collector, so the newest stories are saved.
4. It sets `cutoff` to the time right after the collector finished.
5. It reads the candidate stories from Supabase.
6. The AI picks and summarizes.
7. It sends the reply with `sendMessage`, and only then saves `last_success_at = cutoff`.

A daily Vercel Cron job also runs the collector (`app/api/cron/collect/route.js`, protected by `CRON_SECRET`). The free Hobby plan allows one run per day per job. Vercel now calls Cron Jobs a legacy feature and is moving to Schedules (beta), so check the current docs before building this.

Details to handle:
- Ignore everything except text messages in a private chat. Ask Telegram for `message` updates only (`allowed_updates`).
- Telegram repeats an update when it gets no success answer. Claim each `update_id` in the database before working on it, in one statement, so two copies cannot both be answered. Compare with "is different from the last one", not "is larger", because the numbering can restart at a random value.
- If something fails after the 200, send a short "try again" message. Telegram will not repeat an update that was already accepted.
- If a secret or the allowed user ID is missing, refuse every request.
- Escape titles and summaries for the chosen text format, or send plain text.

## Database
```sql
create table stories (
  id bigint generated always as identity primary key,
  url text not null unique,
  title text not null,
  description text,
  source text not null,
  category text not null,
  popularity integer,
  published_at timestamptz not null,
  first_seen_at timestamptz not null default now()
);
create index stories_first_seen_idx on stories (first_seen_at);
create index stories_published_idx on stories (published_at);

create table bot_state (
  id text primary key default 'me',
  last_success_at timestamptz,
  last_update_id bigint
);
insert into bot_state (id) values ('me');

-- Required on current Supabase projects: new tables are not reachable
-- through the API until access is granted. Only the server role gets it.
grant select, insert, update, delete
  on table public.stories, public.bot_state to service_role;

-- No public policies: only the server (secret key) can read or write.
alter table stories enable row level security;
alter table bot_state enable row level security;
```

Save this SQL in the repository as `supabase/schema.sql`, so the database can be rebuilt.

## Choosing candidates
- First request: `published_at` in the last 24 hours.
- Later: `first_seen_at` after `last_success_at` and up to `cutoff`, AND `published_at` in the last 7 days. This also catches stories collected late.
- Use `cutoff`, not the time the message arrived. The collector runs after the message arrives, so using the arrival time would send the same stories again next time.
- Send the AI at most about 60 candidates, highest popularity first, keeping some from every source.

## Collector
- New code in `lib/collector.js`. Reuse `normalizeArticle` and `categorize`.
- The existing fetchers cache for 24 hours and fall back to sample data, so the collector must fetch with `cache: 'no-store'` and return an empty list on failure.
- Save popularity so "big" can be judged:
  - Hacker News: Algolia `search` with a date filter and a minimum `points` value.
  - Dev.to: `positive_reactions_count`.
  - GitHub: stars.
- Upsert on `url`, updating popularity without changing `first_seen_at`.
- One failing source must not stop the others.
- Delete stories older than 30 days, so the free database stays small.

## AI summary
- A free-tier model such as Google Gemini. Model name in `GEMINI_MODEL`.
- The AI receives numbered stories and returns JSON: chosen numbers and summaries. Links come from the database, never from the AI.
- Treat titles and descriptions as data, not instructions.
- On the free tier, Google may use what is sent to improve its products. Send only public headlines, never user IDs or messages.
- If the AI fails, send the top 5 by popularity with titles and links.
- The reply must fit Telegram's text message limit (check the current Bot API docs).

## Later
- TechPulse shows the saved stories from Supabase.
- More sources. NewsAPI's free plan is for development only, so keep it off the live site and the bot.
