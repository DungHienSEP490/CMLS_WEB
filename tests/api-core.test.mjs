import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "vite";

let vite;
let ApiError;
let authApi;
let http;
let createHttpClient;
let parseEnv;
let queryClient;

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, watch: null, ws: false },
  });
  ({ createHttpClient, http } = await vite.ssrLoadModule("/src/lib/http.ts"));
  ({ parseEnv } = await vite.ssrLoadModule("/src/config/env.ts"));
  ({ ApiError } = await vite.ssrLoadModule("/src/lib/api-error.ts"));
  ({ authApi } = await vite.ssrLoadModule("/src/apis/auth.api.ts"));
  ({ queryClient } = await vite.ssrLoadModule("/src/lib/query-client.ts"));
});

after(async () => {
  await vite?.close();
});

const baseUrl = "https://api.example.test/api/v1";
const success = {
  code: "SUCCESS",
  success: true,
  message: "Thành công",
  timestamp: "2026-12-27T00:00:00Z",
};

function createTestClient(options) {
  const client = createHttpClient(options);
  client.defaults.env = { fetch: (...args) => globalThis.fetch(...args) };
  return client;
}

await test("auth API examples post public credentials and refresh through a bearer header only", async (t) => {
  const credentials = {
    email: "user@example.test",
    password: "example-password",
  };
  const registration = { ...credentials, firstName: "An", lastName: "Tran" };
  const tokens = { accessToken: "next-access", refreshToken: "next-refresh" };
  t.mock.method(globalThis, "fetch", async (request) => {
    assert.equal(request.method, "POST");
    assert.equal(request.credentials, "omit");
    assert.equal(request.headers.get("cookie"), null);

    switch (new URL(request.url).pathname) {
      case "/api/v1/auth/login":
        assert.equal(request.headers.get("authorization"), null);
        assert.deepEqual(await request.json(), credentials);
        return Response.json({ ...success, data: tokens });
      case "/api/v1/auth/register":
        assert.equal(request.headers.get("authorization"), null);
        assert.deepEqual(await request.json(), registration);
        return Response.json(success, { status: 201 });
      case "/api/v1/auth/refresh":
        assert.equal(
          request.headers.get("authorization"),
          "Bearer old-refresh",
        );
        assert.equal(await request.text(), "");
        return Response.json({ ...success, data: tokens });
      default:
        assert.fail(`Unexpected auth request: ${request.url}`);
    }
  });

  const client = createTestClient({
    baseUrl,
    auth: {
      getAccessToken: () => "old-access",
      isTokenExpired: () => false,
      refreshAccessToken: () =>
        assert.fail("Do not auto-refresh an auth request"),
    },
  });
  t.mock.method(http, "data", client.data);
  assert.deepEqual(await authApi.login(credentials), tokens);
  assert.equal(await authApi.register(registration), undefined);
  assert.deepEqual(await authApi.refreshToken("old-refresh"), tokens);
});

await test("auth API rejects a login success envelope without tokens", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json(success));
  t.mock.method(http, "data", createTestClient({ baseUrl }).data);
  await assert.rejects(
    authApi.login({ email: "user@example.test", password: "example-password" }),
    { name: "ApiError", kind: "invalid-response" },
  );
});

await test("HTTP client omits cookies but still sends session and locale headers", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    assert.equal(request.credentials, "omit");
    assert.equal(request.headers.get("cookie"), null);
    assert.equal(request.headers.get("authorization"), "Bearer header-token");
    return Response.json({
      ...success,
      data: request.headers.get("accept-language"),
    });
  });
  const client = createTestClient({ baseUrl, getLocale: () => "vi" });
  assert.equal(
    await client.data("courses", {
      headers: { Authorization: "Bearer header-token" },
    }),
    "vi",
  );
  assert.equal(
    await client.data("courses", {
      withCredentials: true,
      headers: {
        "Accept-Language": "en",
        Authorization: "Bearer header-token",
        Cookie: "session=ignored",
      },
    }),
    "en",
  );
});

await test("authenticated requests share one refresh and replay once with the new bearer token", async (t) => {
  let accessToken = "old-token";
  let refreshes = 0;
  let replayed = 0;
  const expired = { ...success, success: false, code: "EXPIRED" };
  t.mock.method(globalThis, "fetch", async (request) => {
    const token = request.headers.get("authorization");
    if (token === "Bearer new-token") {
      replayed++;
      if (request.url.endsWith("/still-expired")) {
        return Response.json(expired, { status: 401 });
      }
      return Response.json({ ...success, data: "ok" });
    }
    assert.equal(token, "Bearer old-token");
    return Response.json(expired, { status: 401 });
  });
  const client = createTestClient({
    baseUrl,
    auth: {
      getAccessToken: () => accessToken,
      isTokenExpired: (error) => error.code === "EXPIRED",
      async refreshAccessToken() {
        refreshes++;
        await delay(5);
        accessToken = "new-token";
        return accessToken;
      },
    },
  });
  await Promise.all([
    assert.rejects(client.data("still-expired"), { kind: "http", status: 401 }),
    client.data("courses").then((data) => assert.equal(data, "ok")),
  ]);
  assert.equal(refreshes, 1);
  assert.equal(replayed, 2);
});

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
    createHttpClient({ baseUrl: undefined }).get("courses"),
    /VITE_API_BASE_URL/,
  );
});

await test("Axios post keeps the API prefix, query params, interceptors and response envelope", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    assert.equal(request.url, baseUrl + "/courses?page=0&active=false");
    assert.equal(request.method, "POST");
    assert.equal(request.headers.get("content-type"), "application/json");
    assert.equal(request.headers.get("accept-language"), "vi");
    assert.equal(request.headers.get("x-request-source"), "test");
    assert.deepEqual(await request.json(), { title: "React" });
    return Response.json({ ...success, data: { id: 42 } });
  });
  const client = createTestClient({ baseUrl });
  client.interceptors.request.use((config) => {
    config.headers.set("X-Request-Source", "test");
    return config;
  });
  assert.deepEqual(
    (
      await client.post(
        "/courses",
        { title: "React" },
        {
          params: { page: 0, active: false, omitted: undefined },
          headers: { "Accept-Language": "vi" },
        },
      )
    ).data,
    { ...success, data: { id: 42 } },
  );
});

await test("Axios post accepts multipart uploads and a 204 response without parsing JSON", async (t) => {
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
    (await createTestClient({ baseUrl }).post("uploads", body)).data,
    undefined,
  );
});

await test("data preserves the backend page metadata and accepts a message-only success", async (t) => {
  const page = {
    items: [{ id: 42 }],
    page: 0,
    size: 20,
    totalElements: 1,
    totalPages: 1,
    first: true,
    last: true,
  };
  t.mock.method(globalThis, "fetch", async (request) =>
    request.url.endsWith("/courses")
      ? Response.json({ ...success, data: page })
      : Response.json(success),
  );
  const client = createTestClient({ baseUrl });
  assert.deepEqual(await client.data("courses"), page);
  assert.equal(await client.data("archive"), undefined);
});

await test("request normalizes backend and non-JSON HTTP errors", async (t) => {
  const payload = {
    success: false,
    code: "INVALID_TITLE",
    message: "Invalid title",
    fieldErrors: { title: "Title is required" },
    path: "/api/v1/courses",
    timestamp: "2026-12-27T00:00:00Z",
  };
  t.mock.method(globalThis, "fetch", async (request) =>
    request.url.endsWith("/courses")
      ? Response.json(payload, { status: 422 })
      : new Response("<html>unavailable</html>", { status: 503 }),
  );
  const client = createTestClient({ baseUrl });
  await assert.rejects(client.get("courses"), {
    name: "ApiError",
    kind: "http",
    status: 422,
    code: "INVALID_TITLE",
    message: "Invalid title",
    fieldErrors: { title: "Title is required" },
    details: payload,
  });
  await assert.rejects(client.get("health"), {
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
        code: "DUPLICATE",
        success: false,
        fieldErrors: { title: "Title already exists" },
      });
    }
    if (request.url.endsWith("/invalid-json")) return new Response("{");
    return Response.json({ ...success, success: "true" });
  });
  const client = createTestClient({ baseUrl });
  await assert.rejects(client.data("failure"), {
    kind: "api",
    status: 200,
    code: "DUPLICATE",
    fieldErrors: { title: "Title already exists" },
  });
  await assert.rejects(client.data("invalid-envelope"), {
    kind: "invalid-response",
  });
  await assert.rejects(client.get("invalid-json"), {
    kind: "invalid-response",
  });
});

await test("request classifies network failure or timeout and preserves caller cancellation", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) => {
    if (request.url.endsWith("/offline"))
      throw new TypeError("Failed to fetch");
    await delay(500, undefined, { signal: request.signal });
    return Response.json(success);
  });
  const client = createTestClient({ baseUrl, timeoutMs: 15 });
  await assert.rejects(client.get("offline"), { kind: "network" });
  await assert.rejects(client.get("slow"), { kind: "timeout" });
  const controller = new AbortController();
  const aborted = client.get("cancelled", { signal: controller.signal });
  controller.abort();
  await assert.rejects(aborted, { name: "AbortError" });
});

await test("request rejects endpoints outside the configured API prefix", async (t) => {
  let sent = 0;
  t.mock.method(globalThis, "fetch", async () => {
    sent += 1;
    return Response.json(success);
  });
  const client = createTestClient({ baseUrl });
  for (const path of [
    "../private",
    "//other.example.test/path",
    "https://other.example.test/",
  ]) {
    await assert.rejects(client.get(path), TypeError);
  }
  assert.equal(sent, 0);
});

await test("query retries transient failures once, caches success, and does not retry validation errors", async (t) => {
  t.after(() => queryClient.clear());

  let calls = 0;
  const courses = {
    queryKey: ["courses", { page: 0 }],
    retryDelay: 0,
    queryFn: () => {
      calls++;
      if (calls === 1) throw new ApiError("network", "Offline");
      return [{ id: 42 }];
    },
  };
  assert.deepEqual(await queryClient.fetchQuery(courses), [{ id: 42 }]);
  assert.deepEqual(await queryClient.fetchQuery(courses), [{ id: 42 }]);
  assert.equal(calls, 2);

  let validationCalls = 0;
  await assert.rejects(
    queryClient.fetchQuery({
      queryKey: ["courses", { page: -1 }],
      retryDelay: 0,
      queryFn: () => {
        validationCalls++;
        throw new ApiError("http", "Invalid page", { status: 422 });
      },
    }),
    { kind: "http", status: 422 },
  );
  assert.equal(validationCalls, 1);
});
