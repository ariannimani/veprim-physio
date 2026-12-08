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
2. `pnpm db:migrate:remote`
3. Create the staff login: `node scripts/create-staff.mjs <email> > staff.sql`, then `pnpm wrangler d1 execute veprim-physio --remote --file staff.sql`, then delete `staff.sql`.
4. `NEXT_PUBLIC_API_MODE=live pnpm deploy`

## Rules the code keeps

- An appointment is confirmed only by the server after it has verified payment. The browser's return address is never proof.
- Double booking is prevented by the database: `appointment_blocks` has one row per 15-minute block with a primary key on `(date, block)`.
- Payments go through the adapter in `worker/payments.ts`. Only the **mock** provider exists. TEB Virtual POS must be written from TEB's official documentation; nothing about it is guessed.
- Only name, phone, email and appointment details are stored. No diagnoses or medical history.
- Not connected yet: confirmation emails, Google Calendar, card payments, database backups to R2.
