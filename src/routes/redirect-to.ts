import { matchPath } from "react-router";

import { ROUTE_PATHS } from "@/config/paths";

const REDIRECT_TO = "redirectTo";
const REFERENCE_ORIGIN = "https://cmls.invalid";

export function getSignInRedirect(destination: string): string {
  const params = new URLSearchParams({ [REDIRECT_TO]: destination });
  return `${ROUTE_PATHS.signIn}?${params.toString()}`;
}

export function getSafeRedirectTo(destination: string | null): string {
  if (
    !destination?.startsWith("/") ||
    destination.startsWith("//") ||
    !URL.canParse(destination, REFERENCE_ORIGIN)
  ) {
    return ROUTE_PATHS.dashboard;
  }

  const url = new URL(destination, REFERENCE_ORIGIN);
  if (
    url.origin !== REFERENCE_ORIGIN ||
    url.pathname.startsWith("//") ||
    matchPath(ROUTE_PATHS.signIn, url.pathname) ||
    matchPath(ROUTE_PATHS.signUp, url.pathname)
  ) {
    return ROUTE_PATHS.dashboard;
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

export function getPostLoginRedirect(params: URLSearchParams): string {
  return getSafeRedirectTo(params.get(REDIRECT_TO));
}
