import { Navigate, Outlet, useLocation, useSearchParams } from "react-router";

import { getPostLoginRedirect, getSignInRedirect } from "../redirect-to";

export type SessionStatus = "loading" | "guest" | "authenticated";

type RouteGuardProps = {
  sessionStatus: SessionStatus;
};

export function ProtectedRoute({ sessionStatus }: RouteGuardProps) {
  const { pathname, search, hash } = useLocation();

  if (sessionStatus === "loading") return null;
  if (sessionStatus === "guest") {
    return (
      <Navigate to={getSignInRedirect(pathname + search + hash)} replace />
    );
  }

  return <Outlet />;
}

export function GuestRoute({ sessionStatus }: RouteGuardProps) {
  const [searchParams] = useSearchParams();

  if (sessionStatus === "loading") return null;
  if (sessionStatus === "authenticated") {
    return <Navigate to={getPostLoginRedirect(searchParams)} replace />;
  }

  return <Outlet />;
}
