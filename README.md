# LinguaMatch — Trial Lesson Booking Demo

## Live demo

https://upwork-demo-w1317-m-aws-full-stack.vercel.app


A working slice of a language-teacher marketplace. It covers the hardest part to get right: searching teachers, booking a trial in the right timezone, and an AI note on why a teacher fits you.

## What it demonstrates

- **Marketplace grid** of 8 seeded teachers (languages, specialties, price, rating, intro-video thumbnail). You can filter by language and specialty instantly, with no page reload, and the filters are kept in the URL.
- **Timezone-correct slots.** Each teacher's trial slots are defined in the teacher's home timezone and shown in yours. Your timezone defaults to the one the browser detects and you can change it in the header. Luxon handles DST, and the teacher's local time is always shown alongside yours.
- **Trial booking.** A server action writes the booking to an **httpOnly cookie**, not to server memory, so it survives reloads and works across serverless instances. The confirmation shows your local time and the teacher's local time, and the booking appears under **My Bookings** (`/bookings`).
- **AI "why this teacher fits you" note** for a goal you type:
  - **Bring your own key:** in `/settings`, pick Anthropic, OpenAI or Google, paste a key and choose a model. The key stays in `localStorage.byok`, and calls go from the browser to the provider through the Vercel AI SDK.
  - **No key:** the app's `/api/match` route queues the prompt on the author's shared endpoint (`DEMO_LLM_URL`, set only at deploy time; no token) and the browser polls for up to 3 minutes, with a visible progress message. This path is slow by design.
  - **No key and no shared endpoint** (or the endpoint is busy or fails): you get a seeded, goal-aware match note plus a hint to add a key. You never see an error.

Out of scope: payments, accounts, video calls, messaging, rescheduling, AWS infrastructure.

## Routes

| Route | What it shows |
|---|---|
| `/` | Marketplace grid with language/specialty filters and the timezone selector |
| `/teacher/[id]` | Profile, slots converted to your timezone, AI fit note, booking |
| `/bookings` | Your booked trials, read from the cookie |
| `/settings` | BYOK provider, key and model |

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Optional: `DEMO_LLM_URL=<shared queue url> pnpm dev` turns on the keyless shared-AI path. Without it, the app falls back to seeded notes.

## Tests

Playwright acceptance tests, one or more per PRD acceptance criterion. They use a mock BYOK provider and run with `DEMO_LLM_URL` unset:

```bash
pnpm exec playwright install chromium
pnpm test           # set DEMO_TEST_PORT to use a port other than 3000
```
