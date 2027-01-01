type FirebaseServiceAccount = {
  project_id: string;
  client_email: string;
  private_key: string;
  token_uri?: string;
};

type FirestoreDocument = {
  name: string;
  updateTime?: string;
};

type RunQueryResult = {
  document?: FirestoreDocument;
};

const OAUTH_SCOPE = "https://www.googleapis.com/auth/datastore";
const JWT_GRANT =
  "urn:ietf:params:oauth:grant-type:jwt-bearer";
const BATCH_SIZE = 50;

function base64Url(value: string | Uint8Array): string {
  const bytes =
    typeof value === "string" ? new TextEncoder().encode(value) : value;

  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodePrivateKey(pem: string): ArrayBuffer {
  const base64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");

  const bytes = Uint8Array.from(atob(base64), (character) =>
    character.charCodeAt(0),
  );

  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

async function createAccessToken(
  account: FirebaseServiceAccount,
): Promise<string> {
  const tokenUri =
    account.token_uri ?? "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1000);

  const header = base64Url(
    JSON.stringify({ alg: "RS256", typ: "JWT" }),
  );
  const claims = base64Url(
    JSON.stringify({
      iss: account.client_email,
      scope: OAUTH_SCOPE,
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    }),
  );

  const unsignedToken = header + "." + claims;
  const signingKey = await crypto.subtle.importKey(
    "pkcs8",
    decodePrivateKey(account.private_key),
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    signingKey,
    new TextEncoder().encode(unsignedToken),
  );

  const assertion = unsignedToken + "." + base64Url(new Uint8Array(signature));
  const response = await fetch(tokenUri, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: JWT_GRANT,
      assertion,
    }),
  });

  if (!response.ok) {
    throw new Error(
      "Google OAuth token exchange failed (" + response.status + ").",
    );
  }

  const result = (await response.json()) as {
    access_token?: string;
  };

  if (!result.access_token) {
    throw new Error("Google OAuth did not return an access token.");
  }

  return result.access_token;
}

async function getDueDocuments(
  projectId: string,
  accessToken: string,
  now: Date,
): Promise<FirestoreDocument[]> {
  const endpoint =
    "https://firestore.googleapis.com/v1/projects/" +
    encodeURIComponent(projectId) +
    "/databases/(default)/documents:runQuery";

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "articles" }],
        where: {
          compositeFilter: {
            op: "AND",
            filters: [
              {
                fieldFilter: {
                  field: { fieldPath: "status" },
                  op: "EQUAL",
                  value: { stringValue: "scheduled" },
                },
              },
              {
                fieldFilter: {
                  field: { fieldPath: "scheduledAt" },
                  op: "LESS_THAN_OR_EQUAL",
                  value: { timestampValue: now.toISOString() },
                },
              },
            ],
          },
        },
        orderBy: [
          {
            field: { fieldPath: "scheduledAt" },
            direction: "ASCENDING",
          },
        ],
        limit: BATCH_SIZE,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      "Firestore scheduled-article query failed (" + response.status + ").",
    );
  }

  const results = (await response.json()) as RunQueryResult[];

  return results
    .map((result) => result.document)
    .filter((document): document is FirestoreDocument => Boolean(document?.name));
}

async function publishDocument(
  document: FirestoreDocument,
  accessToken: string,
  publishedAt: Date,
): Promise<"published" | "changed"> {
  const endpoint = new URL(
    "https://firestore.googleapis.com/v1/" + document.name,
  );

  for (const field of ["status", "publishedAt", "updatedAt", "scheduledAt"]) {
    endpoint.searchParams.append("updateMask.fieldPaths", field);
  }

  // Do not overwrite an administrator's reschedule/cancel action if it
  // happened after the due-document query was read.
  if (document.updateTime) {
    endpoint.searchParams.set(
      "currentDocument.updateTime",
      document.updateTime,
    );
  }

  const timestamp = publishedAt.toISOString();
  const response = await fetch(endpoint.toString(), {
    method: "PATCH",
    headers: {
      Authorization: "Bearer " + accessToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        status: { stringValue: "published" },
        publishedAt: { timestampValue: timestamp },
        updatedAt: { timestampValue: timestamp },
        scheduledAt: { nullValue: null },
      },
    }),
  });

  if (response.status === 409 || response.status === 412 || response.status === 404) {
    return "changed";
  }

  if (!response.ok) {
    throw new Error(
      "Firestore could not publish a scheduled article (" +
        response.status +
        ").",
    );
  }

  return "published";
}

/**
 * Called by the GitHub Actions scheduled workflow. The service-account
 * credential is supplied as a GitHub Actions secret and never stored in Firestore
 * or committed to source control.
 */
export async function publishDueArticles(
  serviceAccountJson: string,
): Promise<void> {
  let account: FirebaseServiceAccount;

  try {
    account = JSON.parse(serviceAccountJson) as FirebaseServiceAccount;
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON.");
  }

  if (!account.project_id || !account.client_email || !account.private_key) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT is missing project_id, client_email, or private_key.",
    );
  }

  const now = new Date();
  const accessToken = await createAccessToken(account);
  const dueDocuments = await getDueDocuments(
    account.project_id,
    accessToken,
    now,
  );

  let published = 0;
  let changed = 0;
  let failed = 0;

  for (const document of dueDocuments) {
    try {
      const result = await publishDocument(document, accessToken, now);
      if (result === "published") published++;
      else changed++;
    } catch (error) {
      failed++;
      console.error("Scheduled article publish failed:", document.name, error);
    }
  }

  console.log(
    "Scheduled publishing run:",
    JSON.stringify({
      checked: dueDocuments.length,
      published,
      changed,
      failed,
    }),
  );

  if (failed > 0) {
    throw new Error(
      failed + " scheduled article(s) could not be published. They will be retried on the next cron run.",
    );
  }
}
