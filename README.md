# Bible Reading Plan

A small web app for reading through the Bible in a year together. Anyone can sign in with
an email address (no password), check off each day's reading, see how far behind or ahead
they are, and follow the progress of everyone who chooses to share theirs.

- **Today** – the day's passage, a link to read it, streak, and a catch-up list
- **Plan** – the whole year, month by month, like the printed sheet
- **Together** – progress of everyone who shares
- **Settings** – name, daily reminder email, sharing

## How it fits together

| Piece | Role |
| --- | --- |
| Next.js on Vercel | The app, plus three server routes under `src/app/api` |
| Supabase | Accounts and data (`profiles`, `reading_progress`), protected by row level security |
| Resend | Sends the sign-in code email and the daily reminder |

The reading plan itself is in `src/lib/plan.ts`. Progress is stored per user, per year, by
calendar day (`MM-DD`), so the same plan works every year.

Sign-in: `/api/auth/send` creates a one-time code with the Supabase admin API and emails it
through Resend. The browser then exchanges the code (or the emailed link) for a session.

Reminders: Vercel Cron calls `/api/cron/reminders` once a day at 11:00 UTC (see
`vercel.json`). It emails the day's reading to everyone with reminders on who hasn't
already checked it off.

## Setup

1. **Supabase** – run `supabase/migrations/0001_init.sql` against the project.
2. **Resend** – verify a sending domain and create an API key.
3. **Vercel** – set the environment variables listed in `.env.example`.

## Local development

```bash
cp .env.example .env.local   # fill in the values
npm install
npm run dev
```
