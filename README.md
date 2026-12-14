# uzairvawda-portfolio

Personal portfolio for [uzairvawda.me](https://uzairvawda.me) — software engineer + MBA candidate.

- **`/`** — the portfolio: about, experience, work, skills, education, the MBA track, contact
- **`/tools`** — a case study and an interactive tool from each MBA class (`src/app/tools/`)
- **`/speaking`** — talks and panels, listed once written up (empty for now)

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind CSS v4 · shadcn/ui · motion (framer-motion)
- Cloud Firestore (Firebase Admin SDK, server only; deny-all security rules) for contact form storage
- Resend for transactional email
- Vercel hosting · GitHub Actions CI
- Vitest (unit) · Playwright (E2E)

## Local development

```bash
npm install
cp .env.example .env.local
# fill in Firebase service account + Resend keys
npm run dev
```

Open <http://localhost:3000>.

## Scripts

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm start` — serve production build
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript
- `npm test` — Vitest
- `npm run test:e2e` — Playwright (builds and serves the site on port 3100)

## Environment variables

See `.env.example`. Real values live in Vercel project settings, never committed.

## Firestore

`firestore.rules` (deny all client access) and `firestore.indexes.json` (the
rate-limit index) are deployed with:

```bash
npx firebase-tools deploy --only firestore:rules,firestore:indexes --project <project-id>
```

See `LAUNCH.md` section 1 for the full setup.

## Deployment

Pushes to `main` auto-deploy to Vercel production. Preview deploys on every PR.
