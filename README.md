# SchoolTrack TN

**SchoolTrack TN** is a lightweight school visit and relationship-tracking application built to help manage school information, field visits, follow-ups, and leads across Tamil Nadu.

## Tech stack

Next.js App Router, React, TypeScript, Tailwind CSS, Neon PostgreSQL, Drizzle ORM, and npm.

## Getting started

1. Install Node.js LTS and npm.
2. Clone the repository and run `npm install`.
3. Configure `DATABASE_URL` and `AUTH_SECRET` in `.env.local`.
4. Run `npx drizzle-kit migrate`.
5. Start the app with `npm run dev`.

Keep credentials out of source control. Test migrations against a development database before production.

## Push notifications

The feature branch supports Web Push reminders for pending visit follow-ups. The scheduler uses the existing `visits.follow_up_date` and `visits.follow_up_completed` fields.

Reminder timing (India Standard Time):
- One day before the follow-up, at 8:00 AM.
- On the follow-up date, at 8:00 AM.
- Once when the follow-up is overdue. A new reminder can be sent if its follow-up date is changed.

The scheduled function runs daily at 02:30 UTC (08:00 Asia/Kolkata). Netlify scheduled functions run automatically only on published deploys; for a branch deployment, use **Run now** in Netlify's Functions page to test it manually.

### Feature flag

The feature is OFF unless both flags are explicitly enabled:

- `ENABLE_FOLLOW_UP_PUSH=true` (server-side)
- `NEXT_PUBLIC_ENABLE_FOLLOW_UP_PUSH=true` (client-side)

Set these only on the feature-branch deployment while testing. Leave them unset or false on production until the feature is approved.

### Required environment variables

- `DATABASE_URL` — Neon PostgreSQL connection string.
- `AUTH_SECRET` — existing app session secret.
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` — public VAPID key used by the browser.
- `VAPID_PRIVATE_KEY` — private VAPID key; server-side only.
- `VAPID_SUBJECT` — contact URI such as `mailto:admin@example.com`.

Generate a VAPID key pair once with `npx web-push generate-vapid-keys`. Store the keys as deployment secrets; never commit them.

### Database migration

Apply `drizzle/0004_push_notification_logs.sql` after the existing `0003_push_subscriptions.sql` migration. The migration adds a unique delivery log per device, visit, reminder type, and follow-up date to prevent duplicate notifications.

### Device setup and testing

1. Deploy the feature branch to a Netlify branch deployment.
2. Set both feature flags and the VAPID variables in that branch's environment.
3. Apply migrations to the development Neon database.
4. Open the installed PWA on the phone and enable notifications from Settings.
5. Create test follow-ups for tomorrow, today, and yesterday.
6. In Netlify, open Functions, select `send-follow-up-reminders`, and choose **Run now**.
7. Confirm each registered device receives the expected notification. Run it again; the delivery log should prevent duplicates.

On iPhone, install the PWA to the Home Screen and open the installed app before requesting notification permission. Browser and OS support requirements apply.

## Deployment safety

The feature remains disabled by default. Do not enable production flags or merge this branch until the feature has passed branch-deployment testing.
