# Veprim Tigani Physiotherapy

Website, online booking and staff dashboard for the clinic in Peja. Albanian (`/sq/`, default) and English (`/en/`).

## How it is built

| Part | What it is | Runs where |
| --- | --- | --- |
| Pages (`app/`) | Next.js static export: plain HTML, CSS and JS in `out/` | Cloudflare static assets. No server code runs for a page view. |
| Booking API (`worker/`) | One small Worker answering `/api/*` only | Cloudflare Workers |
| Database (`migrations/`) | SQLite schema; the single source of truth for bookings | Cloudflare D1 |

There is no SSR, no Server Actions and no middleware, on purpose: page views are free static files and only real booking or dashboard actions use Worker requests and CPU time.

## Commands

```bash
pnpm dev                 # the site in demo mode (data stays in the browser)
pnpm build               # static export to out/ (demo mode)
pnpm typecheck && pnpm lint && pnpm test
pnpm db:migrate:local    # create the local D1 database
NEXT_PUBLIC_API_MODE=live pnpm preview   # site + real API + local D1 on one port
```

`NEXT_PUBLIC_API_MODE=live` makes the site use `/api/*`. Without it the site runs in demo mode and says so on screen.

## Going live (not done yet)

1. `pnpm wrangler d1 create veprim-physio` and put the printed id in `wrangler.jsonc`.
2. Create the R2 bucket for uploaded photos: `pnpm wrangler r2 bucket create veprim-physio` (already done; the name must match `bucket_name` in `wrangler.jsonc`). It stays private: photos are served by the Worker at `/api/photos/…`.
3. `pnpm db:migrate:remote` (also run it after pulling a change that adds a file to `migrations/`)
4. Create the staff login: `node scripts/create-staff.mjs <email> > staff.sql`, then `pnpm wrangler d1 execute veprim-physio --remote --file staff.sql`, then delete `staff.sql`.
5. `NEXT_PUBLIC_API_MODE=live NEXT_PUBLIC_SITE_URL=https://<domain> pnpm run deploy` (the build refuses to run in live mode without the site address; the sitemap and share previews need it)

### After services change

Staff add, rename and switch off services in the dashboard, and set each one's descriptions, photo, card colour and whether the home page shows it. No deploy is needed: the public pages fetch the services from the booking API every time. Nothing about them is in the built HTML.

Photos are shrunk in the browser before upload (at most 1600 px, WebP or JPEG), checked by the Worker from their first bytes (JPEG, PNG or WebP only, at most 1.5 MB), and stored in R2 under a new name each time, so they can be cached for a year. Replacing or removing a photo deletes the old upload. The photos under `public/photos/` are the launch photos; migration 0003 points the launch services at them.

### Doctors

Staff add doctors under **Mjekët** in the dashboard and choose one when they book or move an appointment. Each doctor has their own diary, so two doctors can see patients at the same time; opening hours and blocked dates apply to the whole clinic. The database guard against double booking is per doctor (`appointment_blocks` has the doctor in its primary key).

Online bookings always go to the **main** doctor, and the public site never shows a doctor's name. The main doctor can be changed in the dashboard but not switched off. Migration 0005 creates the first doctor (named "Veprim Tigani", editable) and gives them every existing appointment.

### Patient emails

Confirmation, change and cancellation emails are built in `worker/email/` (text in `data/emails.ts`) and are **off by default**. `EMAIL_PROVIDER` in `wrangler.jsonc` chooses: `none`, `log` (prints the email to the Worker log, for local testing) or `resend`.

To turn on Resend: verify the domain in Resend, set `EMAIL_PROVIDER` to `resend` and `EMAIL_FROM` to an address on that domain in `wrangler.jsonc`, then `pnpm wrangler secret put RESEND_API_KEY`. This has been tested with the `log` provider and unit tests only, not yet against a real Resend account.

## Rules the code keeps

- An appointment is confirmed only by the server after it has verified payment. The browser's return address is never proof.
- Double booking is prevented by the database: `appointment_blocks` has one row per 15-minute block with a primary key on `(date, block)`.
- Payments go through the adapter in `worker/payments.ts`. Only the **mock** provider exists. TEB Virtual POS must be written from TEB's official documentation; nothing about it is guessed.
- Only name, phone, email and appointment details are stored. No diagnoses or medical history.
- Not connected yet: Google Calendar, card payments, database backups to R2. Emails are built but switched off until Resend is configured.
