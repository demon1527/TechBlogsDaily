import { test } from "node:test";
import assert from "node:assert/strict";
import { publishDueArticles } from "../app/lib/scheduler/publish-due-articles.ts";

function toPem(bytes) {
  let binary = "";
  for (const byte of new Uint8Array(bytes)) {
    binary += String.fromCharCode(byte);
  }

  const base64 = btoa(binary);
  const lines = base64.match(/.{1,64}/g) ?? [];

  return "-----BEGIN PRIVATE KEY-----\n" +
    lines.join("\n") +
    "\n-----END PRIVATE KEY-----";
}

test("publishes due articles through Firestore REST with an update-time precondition", async () => {
  const originalFetch = globalThis.fetch;

  const keyPair = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  );

  const privateKey = toPem(
    await crypto.subtle.exportKey("pkcs8", keyPair.privateKey),
  );

  const calls = [];

  globalThis.fetch = async (input, init = {}) => {
    const url = input instanceof Request ? input.url : String(input);
    calls.push({ url, init });

    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(
        JSON.stringify({ access_token: "test-access-token" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    if (url.endsWith("/documents:runQuery")) {
      const queryBody = JSON.parse(String(init.body));
      assert.equal(
        queryBody.structuredQuery.where.compositeFilter.filters[0]
          .fieldFilter.value.stringValue,
        "scheduled",
      );
      assert.equal(
        queryBody.structuredQuery.where.compositeFilter.filters[1]
          .fieldFilter.op,
        "LESS_THAN_OR_EQUAL",
      );

      return new Response(
        JSON.stringify([
          {
            document: {
              name: "projects/test-project/databases/(default)/documents/articles/article-1",
              updateTime: "2026-12-24T00:00:00.000000Z",
            },
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    if (url.startsWith("https://firestore.googleapis.com/v1/projects/test-project/")) {
      assert.equal(init.method, "PATCH");
      assert.match(url, /currentDocument\.updateTime=/);
      assert.match(url, /updateMask\.fieldPaths=status/);
      assert.match(url, /updateMask\.fieldPaths=publishedAt/);

      const body = JSON.parse(String(init.body));
      assert.equal(body.fields.status.stringValue, "published");
      assert.equal(body.fields.scheduledAt.nullValue, null);
      assert.ok(body.fields.publishedAt.timestampValue);

      return new Response("{}", { status: 200 });
    }

    throw new Error("Unexpected fetch: " + url);
  };

  try {
    await publishDueArticles(
      JSON.stringify({
        project_id: "test-project",
        client_email: "scheduler@test-project.iam.gserviceaccount.com",
        private_key: privateKey,
        token_uri: "https://oauth2.googleapis.com/token",
      }),
    );

    assert.equal(calls.length, 3);
    assert.equal(calls[0].url, "https://oauth2.googleapis.com/token");
    assert.ok(calls[1].url.endsWith("/documents:runQuery"));
    assert.ok(calls[2].url.includes("/articles/article-1"));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects malformed or incomplete service-account credentials", async () => {
  await assert.rejects(
    () => publishDueArticles("not-json"),
    /not valid JSON/,
  );

  await assert.rejects(
    () => publishDueArticles(JSON.stringify({ project_id: "missing-key" })),
    /missing project_id, client_email, or private_key/,
  );
});
