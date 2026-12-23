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

## Security

- `firestore.rules` is the real permission boundary. The admin guard in the browser only controls what is displayed.
- Administrators are accounts with the custom claim `admin: true`, or a UID listed in both `firestore.rules` and `app/lib/firebase/admin.ts`.
- Article HTML goes through `sanitizeArticleHtml` before it is saved or displayed. Inline styles, classes and embeds are removed.
- Public article queries must filter on `status == "published"`, or Firestore rejects them.

### Tests

- `npm run typecheck`
- `npm test` (sanitizer, URL checks, admin list)
- `npm run test:rules` (needs Java 25; downloads the Firestore emulator on first run)

### Deploying the rules

Deploying replaces the rules currently in the Firebase console, so copy those first. Run `npm run test:rules`, deploy the website, then:

`npx firebase-tools@16.0.1 deploy --only firestore:rules --project <your-project-id>`
