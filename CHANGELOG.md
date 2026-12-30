# Changelog

All versions of TechPulse, newest first.

## v1.4.0
- Added the Telegram bot: `/news` replies with the news summary, shows "typing", and remembers the time only after the reply is sent.
- The bot answers one account only, checks a webhook secret and ignores repeated messages.
- Added `npm run telegram` to set up the webhook and the command menu.

## v1.3.0
- Added the AI summary: chooses stories not sent before, and Gemini picks up to 5 and summarizes them.
- A second Gemini model is tried if the first fails; if both fail, the top 5 titles and links are shown.
- Added a development-only preview at `/api/preview`.

## v1.2.0
- Added the news collector (`lib/collector.js`): saves popular Hacker News and Dev.to stories, without duplicates, and deletes stories older than 30 days.
- Added a daily job at `/api/cron/collect` (05:00 UTC), protected by `CRON_SECRET`.

## v1.1.0
- Added the Supabase database: `supabase/schema.sql`, a server-only client in `lib/supabase.js` and `npm run db:test`. The dashboard does not use it yet.
- README brought up to date with the code.

## v1.0.1
- Security: Next.js updated from 16.2.10 to 16.5.3, and helper packages updated. `npm audit` reports 0 problems.
- Removed the `lint` script, because `next lint` no longer exists in Next.js 16.
- Next.js no longer edits `AGENTS.md` when the dev server starts.
- Added the project plan files and the Claude Code safety settings.
- `.gitignore` also excludes Vercel, personal Claude Code, log and editor files.

## v1.0.0
- TechPulse dashboard: 5 sources, 4 categories, filters, search and sample data when a source has no key.
