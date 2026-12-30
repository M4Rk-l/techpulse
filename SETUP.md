# Setup: things you do yourself

## 1. Get the code (use Git, not "Download ZIP")
A ZIP has no Git history, so nothing could be pushed back. In a terminal:
```bash
git clone https://github.com/M4Rk-l/techpulse.git
cd techpulse
npm install
```
Do not clone inside another Git project. If you already have a cloned copy, use it and run `git pull` instead.

## 2. Add the plan files
Copy `CLAUDE.md`, `AGENTS.md`, `PLAN.md`, `CHECKLIST.md`, `SETUP.md` and `CHANGELOG.md` next to `package.json`. The names must be exact, without additions like `AGENTS (1).md`.

## 3. Git identity
Git signs every commit with a name and an email, and in a public repository everyone can see them.
1. On github.com, open **Settings, Emails**. Turn on "Keep my email addresses private" and copy the `...@users.noreply.github.com` address.
2. In the `techpulse` folder:
```bash
git config user.name "M4Rk-l"
git config user.email "PASTE-THE-NOREPLY-ADDRESS"
```
Vercel's free plan deploys only commits by the project's owner. If a deployment is blocked because of the commit author, check this email first.

**First push:** on Windows, Git opens a browser window to sign in to GitHub. Approve it once and Git remembers it. On Mac or Linux it may need another sign-in method, and Claude Code will guide you. Your GitHub password does not work in the terminal.

## 4. Telegram account
1. Install Telegram from the official app store and sign up with your own number.
2. **If it asks you to pay an SMS fee, stop and do not pay.** This happens with some phone numbers. The bot plan would need another free app, so go back to planning first.
3. Under **Settings, Privacy and Security**: set who can see your phone number to **Nobody**, and turn on **Two-Step Verification** with a recovery email.
4. Stay signed in on a second device, for example Telegram Desktop. Login codes can then arrive in the app instead of by SMS.

## 5. Safety settings for Claude Code
In stage 0, Claude Code creates `.claude/settings.json` with exactly this. It must ask before every push, and it cannot open your keys file.
```json
{
  "permissions": {
    "ask": ["Bash(git push *)"],
    "deny": [
      "Read(./.env)",
      "Read(./.env.local)",
      "Bash(git push --force *)",
      "Bash(git push -f *)"
    ]
  }
}
```

## 6. Start
Open the `techpulse` folder in Antigravity. In its terminal run `claude` and sign in with your claude.ai account, so your skills are downloaded too. Then write:

> Start stage 0.

## Accounts (create each one when its stage begins)
| Stage | Service | What you get |
|---|---|---|
| 1 | supabase.com | Project URL and secret key |
| 3 | aistudio.google.com | Gemini API key |
| 4 | @BotFather inside Telegram | Bot token |

Choose the free plan and do not add a payment card. Use your own accounts, and sign in to Supabase with GitHub.

## Environment variables
You paste them yourself into `.env.local` and into Vercel (**Settings, Environment Variables**). Never put them in a chat or a commit. After changing one in Vercel, redeploy, because running deployments keep the old values.
```
SUPABASE_URL=
SUPABASE_SECRET_KEY=
GEMINI_API_KEY=
GEMINI_MODEL=
GEMINI_FALLBACK_MODEL=
CRON_SECRET=
TELEGRAM_BOT_TOKEN=
TELEGRAM_WEBHOOK_SECRET=
TELEGRAM_ALLOWED_USER_ID=
```
- `CRON_SECRET` and `TELEGRAM_WEBHOOK_SECRET` are long random strings you invent. For the Telegram one use only letters, digits, `_` and `-`.
- `TELEGRAM_ALLOWED_USER_ID` is a number that identifies your account. It is not your phone number or username. The setup script in stage 4 shows it.

**If a key leaks:** deleting it from the code is not enough, because Git keeps old versions. Create a new key at the service and cancel the old one.

## Things to watch
- **The bot token is a password.** Anyone who has it controls the bot. If it leaks, get a new one from @BotFather and update it in `.env.local` and Vercel.
- **Only the real @BotFather** (with the blue check mark) creates bots. It never asks for your login code or password.
- **Bot chats are not end-to-end encrypted.** Do not send the bot anything private.
- **Costs:** free limits change. Check them when you set each service up.
- **Supabase:** a free project pauses after about a week with little activity. The daily collector should prevent this. If it pauses, restore it from the dashboard.
- **NewsAPI:** the free plan is for development only. Do not add its key in Vercel.
