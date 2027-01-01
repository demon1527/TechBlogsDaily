# TechBlogsDaily

TechBlogsDaily is a technology, science and innovation publication built with React 19, TypeScript, Vinext, Vite, Firebase Authentication and Cloud Firestore.

## Stack

- React 19 and TypeScript
- Vinext App Router and Vite
- Tailwind CSS 4
- Firebase Authentication and Cloud Firestore
- Firebase Hosting (static export; Spark-compatible)
- GitHub Actions for scheduled article publishing

## Project structure

- `app/(public)/` — public website routes
- `app/admin/` — administrator CMS
- `app/components/` — shared public components
- `app/lib/firebase/` — Firebase configuration and data access
- `app/lib/security/` — HTML and URL validation
- `app/lib/scheduler/` — scheduled publishing through Firestore REST
- `scripts/publish-due-articles.mjs` — GitHub Actions scheduler entry point
- `firestore.rules` — Firestore security boundary
- `firestore.indexes.json` — composite indexes for public article queries

## Local development

Use Node.js 24 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Fill the six `VITE_FIREBASE_*` values in `.env` from Firebase Console → Project settings → Your apps → Web app. Restart Vite after changing environment variables. The real `.env` file is ignored by Git and must never be committed.

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Set `NEXT_PUBLIC_ADSENSE_CLIENT` only when the AdSense publisher ID is available.

The canonical production URL is centralized in `app/lib/site.ts`. Update `SITE_URL` there if the production domain changes.

## Firebase Hosting deployment (Spark)

The app is exported to static files in `out/`. Firebase Hosting serves those files from its global CDN; the browser uses Firebase Authentication and Firestore directly. No Cloudflare account, Worker, Pages project, Images binding, or Cloudflare secret is required.

1. Confirm the Firebase project selected in the CLI is `techblogs-daily`.
2. Ensure the six Firebase web configuration values are present in the local `.env`.
3. Install dependencies with `npm install`.
4. Build and deploy:

```bash
npm run deploy
```

The deploy script runs a fresh static export and deploys only Firebase Hosting to `techblogs-daily`. To preview the static export locally, run `npm run preview`.

Firebase configuration is in `firebase.json`; the Hosting document root is `out/`. The Firestore rules and indexes remain configured alongside Hosting and are not redeployed by the Hosting-only command.

To deploy rules or indexes separately after reviewing the changes:

```bash
npx firebase-tools@16.0.1 deploy --only firestore:rules,firestore:indexes --project techblogs-daily
```

### Dynamic article and topic pages

Firebase Spark Hosting serves static files, not server-rendered React pages. The build queries Firestore for published article slugs and current topic slugs and generates a static HTML page for each one. The existing browser-side Firestore queries still load the live article/category data and the admin CMS remains connected to the same Firebase project.

**Rebuild and redeploy Hosting after publishing a new article or creating/renaming a topic** so its static route and metadata are generated. Existing pages continue to load their live Firestore content. The admin editor uses a static route with an article ID in the query string, so direct visits and refreshes remain supported.

This static export does not provide request-time SSR or per-request metadata. Article metadata is generated at deployment time; it is refreshed on the next deployment. After connecting the Firebase Hosting domain, add the deployed hostname and any custom domain (for example, `techblogs-daily.web.app` and `techblogsdaily.com`) under Firebase Authentication → Settings → Authorized domains so admin sign-in is accepted.

## Scheduled publishing

GitHub Actions replaces the former Cloudflare cron job. Once this migration is merged into the repository default branch and the required secret is configured, the workflow `.github/workflows/publish-scheduled-articles.yml` runs every five minutes (UTC) and can also be started manually from the GitHub Actions tab.

Configure one repository Actions secret:

- Name: `FIREBASE_SERVICE_ACCOUNT`
- Value: the complete JSON key for a dedicated Google Cloud service account for the `techblogs-daily` Firebase project.

Grant that service account only the Firestore data permissions needed to query and update scheduled article documents (for example, `roles/datastore.user`). Keep the JSON private: never commit it, place it in `.env`, or paste its private key into chat. GitHub Actions passes the secret directly to the publishing job.

The scheduler publishes due Firestore articles whose status is `scheduled` and whose `scheduledAt` timestamp has passed. It processes at most 50 per run and uses an update-time precondition so it does not overwrite a concurrent admin reschedule/cancel action. Failed items are reported and retried on the next run.

The scheduler changes Firestore content but does not itself rebuild the static website. After scheduled articles become published, run `npm run deploy` to generate and deploy their public static pages.

## Verification

```bash
npm run typecheck
npm test
npm run test:rules
npm run build
```

The Firestore rules tests use the Firebase Emulator and require Java. CI uses Node 24.

## Admin access

The admin interface uses Firebase Authentication. Firestore rules enforce administrator permissions independently of the client-side route guard.

Current administrator UIDs are maintained in both:

- `app/lib/firebase/admin.ts`
- `firestore.rules`

A test checks that the lists remain synchronized. The rules also support the Firebase custom claim `admin: true`.

## Content and safety

- Public article queries must include `status == "published"`; drafts and scheduled articles are not publicly readable.
- Article HTML is sanitized before it is saved or rendered.
- Article links and image URLs are restricted to safe URL formats.
- Do not add user-submitted HTML or external embed code to the allowed sanitizer tags without a security review.
- The admin browser guard is for navigation and user experience; Firestore rules are the actual data permission boundary.

## Admin CMS modules

- **Authors:** administrator-managed author profiles. Their names appear as suggestions in the article editor; articles retain the selected author display name.
- **Media:** an HTTPS image-reference library for the article editor. It stores URLs and alt text; it does not upload image binaries.
- **Newsletter:** stores subscriber email addresses privately in Firestore and supports admin unsubscribe/reactivate/delete actions. Newsletter campaign delivery is not connected to an email provider.
- **Advertisements:** manages named AdSense placements. Configure a valid publisher ID and ad slot ID, and enable a placement only after the AdSense account and units are approved.
- **Settings:** controls the public contact email, footer tagline, newsletter visibility and global advertising visibility.
- **Activity:** displays recent administrator actions. Activity records are private and append-only.

## Contact and advertising

The contact email is currently `techpulse108@gmail.com`. Replace it in `app/lib/site.ts` with the publication's confirmed contact address.

Ad placements are represented by `app/components/AdSlot.tsx`. Configure the AdSense publisher ID only after the account and ad units are ready.

## Paid article submissions

The public `/submit-article` page accepts original article applications. Submissions are stored as plain text in the private `articleSubmissions` collection and are visible only to administrators.

- Submission does not guarantee acceptance or publication.
- Pricing and publishing terms are agreed with the applicant separately before payment or publication.
- Payment confirmation is manual; no payment processor or checkout is integrated.
- Marking an application as paid does not publish the article. An administrator must create and publish the article separately.
- The submission form does not collect card or banking information.

## Public navigation and theme

The public navigation keeps Home, Blogs and Features visible. The hamburger menu contains the remaining site links and a nested Topics folder. Dark mode is the default; visitors can switch to light mode using the navbar theme control. Public page headings use a shared right-side ad layout, and article cards use a consistent compact height.
