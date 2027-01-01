import { publishDueArticles } from "../app/lib/scheduler/publish-due-articles.ts";

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!serviceAccount) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT GitHub Actions secret is not configured.");
}

await publishDueArticles(serviceAccount);
