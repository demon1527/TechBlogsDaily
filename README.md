# TechBlogsDaily

TechBlogsDaily is a technology, science and innovation publication built with React, TypeScript, Vinext, Vite, Firebase Authentication/Firestore, and Cloudflare Workers.

## Stack

- React 19 and TypeScript
- Vinext App Router on Vite
- Tailwind CSS 4
- Firebase Authentication and Cloud Firestore
- Cloudflare Workers and Cloudflare Images
- DOMPurify for article HTML sanitization

## Project structure

- `app/(public)/` — public website routes
- `app/admin/` — administrator CMS
- `app/components/` — shared public components
- `app/lib/firebase/` — Firebase configuration and data access
- `app/lib/security/` — HTML and URL validation
- `app/lib/scheduler/` — scheduled article publishing
- `worker/index.ts` — Vinext fetch handler plus Cloudflare scheduled-event handler
- `firestore.rules` — Firestore security boundary
- `firestore.indexes.json` — composite indexes for public article queries

## Local development

Use Node.js 24 or newer.

```bash
npm ci
npm run dev
```

Copy `.env.example` to `.env` in the repository root, then fill in the values from **Firebase Console → Project settings → Your apps → Web app → SDK setup and configuration**. Restart the Vite dev server after changing environment variables. The real `.env` file is ignored by Git and must never be committed.

Set the Firebase client configuration in the Vite environment before running the app:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Set `NEXT_PUBLIC_ADSENSE_CLIENT` only when the AdSense publisher ID is available.

The canonical production URL is centralized in `app/lib/site.ts`. Update `SITE_URL` there if the production domain changes.

## Verification

```bash
npm run typecheck
npm test
npm run test:rules
npm run build
```

The Firestore rules tests use the Firebase Emulator and require Java 25. CI runs these checks on Node 24.

## Firebase setup and deployment

Review the current Firebase Console rules and indexes before deploying. Deploying replaces the existing rules and indexes for the selected project.

```bash
npx firebase-tools@16.0.1 deploy --only firestore:rules,firestore:indexes --project <firebase-project-id>
```

The public article queries use composite indexes declared in `firestore.indexes.json`. Deploy those indexes before relying on the paginated blog, article metadata, featured, category, and sitemap queries.

## Scheduled publishing

The Cloudflare Worker runs the scheduled publishing job every five minutes (UTC). It publishes due Firestore articles whose status is `scheduled` and whose `scheduledAt` timestamp has passed.

The scheduler uses the Firestore REST API with a Google service-account credential. It does not use a Firebase client-side admin bypass.

Before enabling scheduled publishing in the deployed Worker:

1. Create a dedicated Google Cloud service account for the Firebase project.
2. Grant it the minimum Firestore data access role required to query and update article documents (for example, Cloud Datastore User / `roles/datastore.user`).
3. Create a JSON key for that service account and keep it private.
4. In Cloudflare Dashboard, open the `techblogsdaily` Worker, go to **Settings → Variables and Secrets**, and add a **Secret** named `FIREBASE_SERVICE_ACCOUNT`.
5. Paste the complete service-account JSON as the secret value, then deploy the Worker.

Never commit the service-account JSON or paste its private key into GitHub source files. The scheduler processes at most 50 due articles per invocation, uses an update-time precondition to avoid overwriting a concurrent admin reschedule/cancel action, and retries remaining due items on the next run.

For local scheduled-event testing, use a local `.dev.vars` file containing `FIREBASE_SERVICE_ACCOUNT`. Do not commit that file.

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

- **Authors:** administrator-managed author profiles. Their names appear as suggestions in the article editor; articles currently retain the selected author display name.
- **Media:** an HTTPS image-reference library that can be used from the article editor. It stores URLs and alt text; it does not upload image binaries.
- **Newsletter:** stores subscriber email addresses privately in Firestore, prevents repeat signups through a deterministic email hash document ID, and supports admin unsubscribe/reactivate/delete actions. Newsletter campaign delivery is not connected to an email provider yet.
- **Advertisements:** manages named AdSense placements. Configure a valid publisher ID and ad slot ID, and enable a placement only after the AdSense account and units are approved.
- **Settings:** controls the public contact email, footer tagline, newsletter visibility and global advertising visibility. Public components receive updates through a Firestore settings subscription.
- **Activity:** displays recent administrator actions. Activity records are private and append-only.

The Firestore rules include separate permissions for authors, media, newsletter subscribers, ad placements, site settings and administrator activity. Run the rules emulator tests before deploying rule changes.

## Contact and advertising

The contact email is currently `techpulse108@gmail.com`. Replace it in `app/lib/site.ts` with the publication's confirmed contact address.

Ad placements are represented by `app/components/AdSlot.tsx`. Configure the AdSense publisher ID only after the account and ad units are ready.

## Paid article submissions

The public `/submit-article` page accepts original article applications. Submissions are stored as plain text in the private `articleSubmissions` collection and are visible only to administrators. The admin Submissions page supports review statuses and internal notes.

- Submission does not guarantee acceptance or publication.
- Pricing and publishing terms are agreed with the applicant separately before payment or publication.
- Payment confirmation is manual; no payment processor or checkout is integrated.
- Marking an application as paid does not publish it. An administrator must create and publish the article separately.
- The submission form does not collect card or banking information.

## Public navigation and theme

The public navigation keeps Home, Blogs and Features visible. The hamburger menu contains the remaining site links and a nested Topics folder. Dark mode is the default; visitors can switch to light mode using the navbar theme control. Public page headings use a shared right-side ad layout, and article cards use a consistent compact height.
