# TechBlogsDaily

Blog website built with vinext (Next.js-style App Router on Vite) and deployed to Cloudflare Workers.

## Scripts

- `npm run dev` starts the dev server.
- `npm run build` builds the Cloudflare Worker output.
- `npm run start` previews the built Worker locally.
- `npm run deploy` deploys the Cloudflare Worker.

## Structure

- `app/(public)` is the public website (header and footer).
- `app/admin` is the admin CMS (sample data for now, Firebase later).
- `app/lib/posts.ts` holds sample posts and categories until Firestore is connected.

## Notes

- AdSense: set `NEXT_PUBLIC_ADSENSE_CLIENT` (for example `ca-pub-1234567890123456`) once the publisher ID is available. Ad placeholders live in `app/components/AdSlot.tsx`.
- Contact emails in the Contact and Privacy pages are placeholders (`contact@techblogsdaily.com`). Replace them with the client's real address.
