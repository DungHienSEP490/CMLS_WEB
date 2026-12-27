import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "vite";

let vite;
let createHttpClient;
let parseEnv;

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, watch: null, ws: false },
  });
  ({ createHttpClient } = await vite.ssrLoadModule("/src/lib/http.ts"));
  ({ parseEnv } = await vite.ssrLoadModule("/src/config/env.ts"));
});

after(async () => {
  await vite?.close();
});

const baseUrl = "https://api.example.test/api/v1";
const success = {
  status: 200,
  code: "OK",
  success: true,
  message: "OK",
  data: null,
};

await test("env accepts an optional base URL and rejects invalid browser API URLs", () => {
  assert.equal(parseEnv({}).VITE_API_BASE_URL, undefined);
  assert.equal(
    parseEnv({ VITE_API_BASE_URL: ` ${baseUrl} ` }).VITE_API_BASE_URL,
    baseUrl,
  );
  for (const value of ["/api", "ftp://api.example.test", baseUrl + "?x=1"]) {
    assert.throws(
      () => parseEnv({ VITE_API_BASE_URL: value }),
      /VITE_API_BASE_URL/,
    );
  }
});

await test("an unconfigured client reports the missing setting before sending a request", async () => {
  await assert.rejects(
    createHttpClient({ baseUrl: undefined }).request("courses"),
    /VITE_API_BASE_URL/,
  );
});

await test("data sends JSON and query params without losing the API prefix, and unwraps the envelope", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    assert.equal(request.url, baseUrl + "/courses?page=0&active=false");
    assert.equal(request.method, "POST");
    assert.equal(request.headers.get("content-type"), "application/json");
    assert.equal(request.headers.get("accept-language"), "vi");
    assert.deepEqual(await request.json(), { title: "React" });
    return Response.json({ ...success, data: { id: 42 } });
  });
  const client = createHttpClient({ baseUrl });
  assert.deepEqual(
    await client.data("/courses", {
      method: "POST",
      params: { page: 0, active: false, omitted: undefined },
      headers: { "Accept-Language": "vi" },
      json: { title: "React" },
    }),
    { id: 42 },
  );
});

await test("request accepts multipart uploads and a 204 response without parsing JSON", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    assert.match(
      request.headers.get("content-type"),
      /^multipart\/form-data; boundary=/,
    );
    assert.equal((await request.formData()).get("title"), "React");
    return new Response(null, { status: 204 });
  });
  const body = new FormData();
  body.set("title", "React");
  assert.equal(
    await createHttpClient({ baseUrl }).request("uploads", {
      method: "POST",
      body,
    }),
    undefined,
  );
});

await test("request normalizes backend and non-JSON HTTP errors", async (t) => {
  const payload = {
    status: 400,
    code: "INVALID_TITLE",
    message: "Invalid title",
    path: "/api/v1/courses",
    timestamp: "2026-12-27T00:00:00Z",
  };
  t.mock.method(globalThis, "fetch", async (request) =>
    request.url.endsWith("/courses")
      ? Response.json(payload, { status: 422 })
      : new Response("<html>unavailable</html>", { status: 503 }),
  );
  const client = createHttpClient({ baseUrl });
  await assert.rejects(client.request("courses"), {
    name: "ApiError",
    kind: "http",
    status: 422,
    code: "INVALID_TITLE",
    message: "Invalid title",
    details: payload,
  });
  await assert.rejects(client.request("health"), {
    name: "ApiError",
    kind: "http",
    status: 503,
    message: "HTTP 503",
  });
});

await test("data distinguishes business failures from invalid success payloads", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    if (request.url.endsWith("/failure")) {
      return Response.json({
        ...success,
        data: undefined,
        status: 409,
        code: "DUPLICATE",
        success: false,
      });
    }
    if (request.url.endsWith("/invalid-json")) return new Response("{");
    return Response.json({ ...success, data: undefined });
  });
  const client = createHttpClient({ baseUrl });
  await assert.rejects(client.data("failure"), {
    kind: "api",
    status: 409,
    code: "DUPLICATE",
  });
  await assert.rejects(client.data("invalid-envelope"), {
    kind: "invalid-response",
  });
  await assert.rejects(client.request("invalid-json"), {
    kind: "invalid-response",
  });
});

await test("request classifies network failure or timeout and preserves caller cancellation", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    if (request.url.endsWith("/offline")) throw new TypeError("offline");
    await delay(500, undefined, { signal: request.signal });
    return Response.json(success);
  });
  const client = createHttpClient({ baseUrl, timeoutMs: 15 });
  await assert.rejects(client.request("offline"), { kind: "network" });
  await assert.rejects(client.request("slow"), { kind: "timeout" });
  const controller = new AbortController();
  const aborted = client.request("cancelled", { signal: controller.signal });
  controller.abort();
  await assert.rejects(aborted, { name: "AbortError" });
});

await test("request rejects endpoints outside the configured API prefix", async (t) => {
  let sent = 0;
  t.mock.method(globalThis, "fetch", async () => {
    sent += 1;
    return Response.json(success);
  });
  const client = createHttpClient({ baseUrl });
  for (const path of [
    "../private",
    "//other.example.test/path",
    "https://other.example.test/",
  ]) {
    await assert.rejects(client.request(path), TypeError);
  }
  assert.equal(sent, 0);
});
