# TechPulse

Blog website built with vinext (Next.js-style App Router on Vite) and deployed to Cloudflare Workers.

## Scripts

- `npm run dev` starts the dev server.
- `npm run build` builds the Cloudflare Worker output.
- `npm run start` previews the built Worker locally.
- `npm run deploy` deploys the Cloudflare Worker.

## Notes

- Posts and categories currently come from `app/lib/posts.ts` (sample data). They will move to Firestore.
- AdSense: set `NEXT_PUBLIC_ADSENSE_CLIENT` (for example `ca-pub-1234567890123456`) once the publisher ID is available. Ad placeholders live in `app/components/AdSlot.tsx`.
