import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import { createServer } from "vite";

let vite;
let ProtectedRoute;
let GuestRoute;
let getSignInRedirect;
let getSafeRedirectTo;

before(async () => {
  vite = await createServer({
    server: { middlewareMode: true, watch: null, ws: false },
  });
  ({ ProtectedRoute, GuestRoute } = await vite.ssrLoadModule(
    "/src/routes/guards/index.ts",
  ));
  ({ getSignInRedirect, getSafeRedirectTo } = await vite.ssrLoadModule(
    "/src/routes/redirect-to.ts",
  ));
});

after(async () => {
  await vite?.close();
});

await test("sign-in redirect preserves an internal path, query and hash", () => {
  const destination = "/profile?tab=security#sessions";
  const url = new URL(
    getSignInRedirect(destination),
    "https://app.example.test",
  );
  assert.equal(url.pathname, "/signin");
  assert.equal(url.searchParams.get("redirectTo"), destination);
  assert.equal(getSafeRedirectTo(destination), destination);
});

await test("post-login redirect rejects off-site URLs and auth loops", () => {
  for (const redirect of [
    null,
    "https://outside.example.test/",
    "//outside.example.test/",
    "/nested/..//outside.example.test/",
    "/\\outside.example.test/",
    "/\\[",
    "/SignIn/?redirectTo=/profile",
    "/signup",
  ]) {
    assert.equal(getSafeRedirectTo(redirect), "/");
  }
});

function renderChild(Guard, sessionStatus) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: ["/profile"] },
      createElement(
        Routes,
        null,
        createElement(
          Route,
          { element: createElement(Guard, { sessionStatus }) },
          createElement(Route, {
            path: "/profile",
            element: createElement("main", null, "Route content"),
          }),
        ),
      ),
    ),
  );
}

await test("guards render only the correct session state and hide content while loading", () => {
  assert.match(renderChild(ProtectedRoute, "authenticated"), /Route content/);
  assert.equal(renderChild(ProtectedRoute, "guest"), "");
  assert.equal(renderChild(ProtectedRoute, "loading"), "");
  assert.match(renderChild(GuestRoute, "guest"), /Route content/);
  assert.equal(renderChild(GuestRoute, "authenticated"), "");
  assert.equal(renderChild(GuestRoute, "loading"), "");
});
