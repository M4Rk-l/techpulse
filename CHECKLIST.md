# Checklist

Finish every stage with "Publishing a stage" in `AGENTS.md`.

## Before opening Claude Code (you)
- [x] `git --version` and `node -v` both print a version
- [x] Repository cloned with Git and plan files copied in (SETUP.md, parts 1 and 2)
- [x] Git name and email set (SETUP.md, part 3)
- [x] You can sign in to GitHub and Vercel
- [x] Vercel is connected to the GitHub repository
- [ ] Telegram account works, and its safety settings are on (SETUP.md, part 4)

## Stage 0: Maintenance (v1.0.1)
- [x] `npm install` and `npm run dev` work
- [x] Current state tagged `v1.0.0` and pushed
- [x] `.claude/settings.json` created from SETUP.md, part 5
- [x] Next.js updated: version 16.2.10 has critical security warnings. 16.5.3 was tested on this project: it builds and `npm audit` reports 0 problems. Use the newest 16.x.
- [x] `lint` script repaired: `next lint` no longer exists in Next.js 16. Use ESLint directly or remove the script.
- [x] Plan files and `CHANGELOG.md` committed
- [x] First push works, and the live site still works after the merge

## Stage 1: Database (v1.1.0)
- [x] Supabase project created
- [x] SQL from PLAN.md run, including the `grant` line, and saved in `supabase/schema.sql`
- [x] Server-only Supabase client in `lib/supabase.js`
- [x] Test: a row can be written and read locally
- [x] README and `.env.local.example` updated
- [x] Keys added in Vercel

## Stage 2: Collector (v1.2.0)
- [x] `lib/collector.js` saves Hacker News and Dev.to stories
- [x] Running it twice creates no duplicates and keeps `first_seen_at`
- [x] No sample data in the table
- [x] Protected daily job. Without the secret it answers 401
- [x] After the merge: the job ran once on the live site

## Stage 3: AI summary (v1.3.0)
- [ ] Candidate selection (24 hours first time, then since last request, 7-day limit)
- [ ] Two requests in a row do not repeat stories
- [ ] AI picks up to 5 stories
- [ ] Fallback works when the AI fails
- [ ] Local preview route shows the reply text (development only)

## Stage 4: Telegram (v1.4.0)
Telegram must reach a public address, and Vercel preview links can be protected. So this stage has two merges.

Part A, connection:
- [ ] Bot created with the official @BotFather, and adding it to groups turned off (`/setjoingroups`)
- [ ] `scripts/telegram-setup.mjs`: shows your user ID, then sets the webhook with its secret, and prints no token
- [ ] Webhook with secret, sender and duplicate checks. It answers nobody while the keys are missing
- [ ] Keys added in `.env.local` and in Vercel
- [ ] Merged and live, webhook set to the live address
- [ ] `/start` from your phone gets the help line

Part B, answers:
- [ ] `/news` returns the summary
- [ ] A second `/news` right after does not repeat stories
- [ ] A request without the secret is refused
- [ ] Another Telegram account gets no answer
- [ ] `/news` appears in the bot's command menu

## Stage 5: Expand (v1.5.0)
- [ ] GitHub source in the collector
- [ ] More sources, one at a time
- [ ] TechPulse reads from Supabase
