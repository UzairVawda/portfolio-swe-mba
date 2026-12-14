# TODO

Open items that need a decision or content from Uzair. Class-tool release
items live in `src/app/tools/CLAUDE.md` (Status → Next).

## Home page content

- **JHParking link.** Removed on 2026-12-14 because `jhparking.app` doesn't
  resolve. Add it back in `src/content/swe.ts` once the site is live.
- **Off-screen interests.** Kept as they are (decided 2026-12-14), even though
  the resume lists different ones.
- **Off-screen photos.** Cards use icons. Real photos would need an `image`
  field on `Interest` in `swe.ts`, files under `public/interests/`, and an
  `Image` in `src/components/sections/interests.tsx`.

## Deferred

- **OG images and richer SEO metadata.**
- **Rate limiting.** The contact form allows one message per IP per minute,
  stored in Firestore. If abuse becomes real, move to Upstash Ratelimit.
