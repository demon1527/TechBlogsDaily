import { after, before, beforeEach, test } from "node:test";
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, query,
  serverTimestamp, setDoc, updateDoc, where,
} from "firebase/firestore";

const ADMIN_UID = "cZtB7jUCLoMRyTx47qRxOzi4Xhf2";
let env, anon, user, admin, claimAdmin;

const article = (extra = {}) => ({
  title: "Title", slug: "title", description: "Summary", content: "<p>Body</p>",
  category: "Technology", imageUrl: "", featured: false, featuredAt: null,
  status: "published", author: "Admin", createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(), publishedAt: serverTimestamp(), scheduledAt: null,
  ...extra,
});
const draft = () => article({ status: "draft", publishedAt: null });

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-techblogsdaily",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
  anon = env.unauthenticatedContext().firestore();
  user = env.authenticatedContext("someone-else").firestore();
  admin = env.authenticatedContext(ADMIN_UID).firestore();
  claimAdmin = env.authenticatedContext("new-editor", { admin: true }).firestore();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "articles/live"), article());
    await setDoc(doc(db, "articles/draft"), draft());
    await setDoc(doc(db, "articles/later"), article({
      status: "scheduled", publishedAt: null, scheduledAt: new Date("2030-01-01"),
    }));
    // An older document with an HTTP image and an unknown field.
    await setDoc(doc(db, "articles/old"), article({
      imageUrl: "http://example.com/a.png", somethingExtra: 1,
    }));
  });
});

after(() => env.cleanup());

test("visitors read published articles only", async () => {
  for (const db of [anon, user]) {
    await assertSucceeds(getDoc(doc(db, "articles/live")));
    await assertSucceeds(getDocs(query(collection(db, "articles"), where("status", "==", "published"))));
    await assertFails(getDoc(doc(db, "articles/draft")));
    await assertFails(getDoc(doc(db, "articles/later")));
    await assertFails(getDocs(collection(db, "articles")));
    await assertFails(getDocs(query(collection(db, "articles"), where("status", "==", "draft"))));
  }
});

test("visitors and ordinary accounts cannot write", async () => {
  for (const db of [anon, user]) {
    await assertFails(addDoc(collection(db, "articles"), article()));
    await assertFails(updateDoc(doc(db, "articles/live"), { featured: true }));
    await assertFails(deleteDoc(doc(db, "articles/live")));
    await assertFails(setDoc(doc(db, "categories/x"), { name: "X", slug: "x" }));
    await assertFails(setDoc(doc(db, "settings/site"), { a: 1 }));
  }
});

test("administrators can do what the CMS does", async () => {
  for (const db of [admin, claimAdmin]) {
    await assertSucceeds(getDocs(collection(db, "articles")));
    await assertSucceeds(addDoc(collection(db, "articles"), article()));
    await assertSucceeds(addDoc(collection(db, "articles"), draft()));
  }
  await assertSucceeds(updateDoc(doc(admin, "articles/draft"), {
    status: "published", publishedAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(doc(admin, "articles/old"), {
    featured: true, featuredAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(getDoc(doc(admin, "articles/legacy-missing")));
  await assertSucceeds(setDoc(doc(admin, "articles/legacy-x"), article({
    createdAt: new Date(), updatedAt: new Date(), publishedAt: new Date(),
    legacy: true, readTime: "4 min read", style: "ai",
  })));
  await assertSucceeds(addDoc(collection(admin, "categories"), {
    name: "Space", slug: "space", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(doc(admin, "articles/live")));
});

test("invalid data is rejected even from administrators", async () => {
  const bad = [
    { title: "" }, { slug: "Bad Slug" }, { status: "hidden" }, { featured: "yes" },
    { imageUrl: "javascript:alert(1)" }, { extra: 1 },
    { status: "scheduled", scheduledAt: null },
  ];
  for (const change of bad) {
    await assertFails(addDoc(collection(admin, "articles"), article(change)));
  }
  await assertFails(updateDoc(doc(admin, "articles/live"), { createdAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(admin, "articles/live"), { imageUrl: "http://example.com/b.png" }));
});

test("admin activity is private, validated, and append-only", async () => {
  for (const db of [anon, user]) {
    await assertFails(getDocs(collection(db, "adminActivity")));
    await assertFails(addDoc(collection(db, "adminActivity"), {
      text: "Published an article",
      createdAt: serverTimestamp(),
    }));
  }

  const created = await addDoc(collection(admin, "adminActivity"), {
    text: "Published an article",
    createdAt: serverTimestamp(),
  });

  await assertSucceeds(getDoc(doc(admin, "adminActivity", created.id)));
  await assertFails(updateDoc(doc(admin, "adminActivity", created.id), {
    text: "Changed history",
  }));
  await assertFails(deleteDoc(doc(admin, "adminActivity", created.id)));
  await assertFails(addDoc(collection(admin, "adminActivity"), {
    text: "x".repeat(241),
    createdAt: serverTimestamp(),
  }));
  await assertFails(addDoc(collection(admin, "adminActivity"), {
    text: "Invalid client timestamp",
    createdAt: new Date(),
  }));
});

test("newsletter signups are validated, private, and admin-managed", async () => {
  const emailHash = "a".repeat(64);
  const subscriberRef = doc(anon, "newsletterSubscribers", emailHash);
  const subscriber = {
    email: "reader@example.com",
    emailHash,
    status: "active",
    consent: true,
    source: "website",
    createdAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(subscriberRef, subscriber));
  await assertFails(getDoc(subscriberRef));
  await assertFails(updateDoc(subscriberRef, {
    status: "unsubscribed",
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(subscriberRef));

  // Repeated signups cannot overwrite the existing record.
  await assertFails(setDoc(subscriberRef, subscriber));

  await assertFails(setDoc(doc(anon, "newsletterSubscribers", "b".repeat(64)), {
    ...subscriber,
    email: "not-an-email",
    emailHash: "b".repeat(64),
  }));

  await assertFails(setDoc(doc(anon, "newsletterSubscribers", "c".repeat(64)), {
    ...subscriber,
    emailHash: "a".repeat(64),
  }));

  await assertSucceeds(getDoc(doc(admin, "newsletterSubscribers", emailHash)));
  await assertSucceeds(updateDoc(doc(admin, "newsletterSubscribers", emailHash), {
    status: "unsubscribed",
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(doc(admin, "newsletterSubscribers", emailHash)));
});

test("newsletter signups are validated, private, and admin-managed", async () => {
  const emailHash = "a".repeat(64);
  const subscriberRef = doc(anon, "newsletterSubscribers", emailHash);
  const subscriber = {
    email: "reader@example.com",
    emailHash,
    status: "active",
    consent: true,
    source: "website",
    createdAt: serverTimestamp(),
  };

  await assertSucceeds(setDoc(subscriberRef, subscriber));
  await assertFails(getDoc(subscriberRef));
  await assertFails(updateDoc(subscriberRef, {
    status: "unsubscribed",
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(subscriberRef));

  // Repeated signups cannot overwrite the existing record.
  await assertFails(setDoc(subscriberRef, subscriber));

  await assertFails(setDoc(doc(anon, "newsletterSubscribers", "b".repeat(64)), {
    ...subscriber,
    email: "not-an-email",
    emailHash: "b".repeat(64),
  }));

  await assertFails(setDoc(doc(anon, "newsletterSubscribers", "c".repeat(64)), {
    ...subscriber,
    emailHash: "a".repeat(64),
  }));

  await assertSucceeds(getDoc(doc(admin, "newsletterSubscribers", emailHash)));
  await assertSucceeds(updateDoc(doc(admin, "newsletterSubscribers", emailHash), {
    status: "unsubscribed",
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(doc(admin, "newsletterSubscribers", emailHash)));
});

test("author profiles are public-readable and admin-managed", async () => {
  const authorRef = doc(admin, "authors", "author-1");
  const author = {
    name: "Alex Morgan",
    slug: "alex-morgan",
    bio: "Technology writer.",
    avatarUrl: "https://images.example.com/alex.jpg",
    websiteUrl: "https://example.com",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertFails(setDoc(doc(user, "authors", "unauthorized"), author));
  await assertSucceeds(setDoc(authorRef, author));
  await assertSucceeds(getDoc(doc(anon, "authors", "author-1")));

  await assertFails(updateDoc(doc(user, "authors", "author-1"), {
    name: "Changed Name",
    slug: "changed-name",
    bio: "",
    avatarUrl: "",
    websiteUrl: "",
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(doc(user, "authors", "author-1")));

  await assertFails(setDoc(doc(admin, "authors", "bad-author"), {
    ...author,
    avatarUrl: "http://insecure.example.com/avatar.jpg",
  }));

  await assertSucceeds(updateDoc(authorRef, {
    name: "Alex Morgan Updated",
    slug: "alex-morgan-updated",
    bio: "Updated technology writer.",
    avatarUrl: "",
    websiteUrl: "",
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(authorRef));
});

test("media library is administrator-only and validates HTTPS assets", async () => {
  const mediaRef = doc(admin, "media", "image-1");
  const media = {
    title: "Featured image",
    url: "https://images.example.com/feature.jpg",
    altText: "A technology circuit board",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertFails(getDocs(collection(anon, "media")));
  await assertFails(setDoc(doc(user, "media", "unauthorized"), media));
  await assertSucceeds(setDoc(mediaRef, media));
  await assertSucceeds(getDoc(mediaRef));
  await assertFails(getDoc(doc(anon, "media", "image-1")));

  await assertFails(setDoc(doc(admin, "media", "insecure"), {
    ...media,
    url: "http://images.example.com/feature.jpg",
  }));

  await assertSucceeds(deleteDoc(mediaRef));
});

test("ad placement configuration is public-readable and admin-managed", async () => {
  const placementRef = doc(admin, "adPlacements", "blog-top");
  const placement = {
    label: "Blog listing top",
    enabled: true,
    clientId: "ca-pub-1234567890123456",
    slotId: "1234567890",
    format: "auto",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await assertFails(setDoc(doc(user, "adPlacements", "blog-top"), placement));
  await assertSucceeds(setDoc(placementRef, placement));
  await assertSucceeds(getDoc(doc(anon, "adPlacements", "blog-top")));
  await assertFails(updateDoc(doc(user, "adPlacements", "blog-top"), {
    enabled: false,
    updatedAt: serverTimestamp(),
  }));

  await assertFails(setDoc(doc(admin, "adPlacements", "invalid"), {
    ...placement,
    clientId: "not-a-publisher-id",
  }));

  await assertSucceeds(updateDoc(placementRef, {
    enabled: false,
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(deleteDoc(placementRef));
});

test("public site settings are readable by visitors and editable only by admins", async () => {
  const settings = {
    contactEmail: "editor@example.com",
    footerTagline: "Technology, science and innovation.",
    newsletterEnabled: true,
    adsEnabled: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const adminRef = doc(admin, "siteSettings", "public");
  const publicRef = doc(anon, "siteSettings", "public");

  await assertSucceeds(getDoc(publicRef));
  await assertFails(setDoc(doc(user, "siteSettings", "public"), settings));
  await assertSucceeds(setDoc(adminRef, settings));
  await assertSucceeds(getDoc(publicRef));
  await assertFails(updateDoc(doc(user, "siteSettings", "public"), {
    adsEnabled: true,
    updatedAt: serverTimestamp(),
  }));
  await assertFails(setDoc(doc(admin, "siteSettings", "private"), settings));
  await assertFails(updateDoc(adminRef, {
    contactEmail: "not-an-email",
    updatedAt: serverTimestamp(),
  }));
  await assertSucceeds(updateDoc(adminRef, {
    newsletterEnabled: false,
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(adminRef));
});

test("public article submissions are private and require valid review consent", async () => {
  const submission = {
    name: "Jamie Writer",
    email: "jamie@example.com",
    title: "A new technology story",
    category: "Technology",
    content: "A".repeat(500),
    status: "pending_review",
    originalityConfirmed: true,
    consent: true,
    source: "website",
    submittedAt: serverTimestamp(),
  };

  const created = await addDoc(collection(anon, "articleSubmissions"), submission);
  const anonymousRef = doc(anon, "articleSubmissions", created.id);
  const adminRef = doc(admin, "articleSubmissions", created.id);

  await assertFails(getDoc(anonymousRef));
  await assertFails(updateDoc(anonymousRef, {
    status: "approved",
    adminNotes: "",
    updatedAt: serverTimestamp(),
  }));
  await assertFails(deleteDoc(anonymousRef));
  await assertSucceeds(getDoc(adminRef));

  await assertSucceeds(updateDoc(adminRef, {
    status: "approved",
    adminNotes: "Editorial review passed.",
    updatedAt: serverTimestamp(),
  }));

  await assertFails(addDoc(collection(anon, "articleSubmissions"), {
    ...submission,
    originalityConfirmed: false,
  }));
  await assertFails(addDoc(collection(anon, "articleSubmissions"), {
    ...submission,
    content: "Too short",
  }));
  await assertFails(updateDoc(adminRef, {
    status: "published_without_payment",
    adminNotes: "",
    updatedAt: serverTimestamp(),
  }));

  await assertSucceeds(deleteDoc(adminRef));
});
