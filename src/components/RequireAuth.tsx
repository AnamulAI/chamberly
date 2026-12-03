import { Navigate, useLocation } from "react-router-dom";
import { useSession } from "../lib/auth";

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * Wraps a route that requires an authenticated session.
 *
 * - While the session is loading it shows a full-screen spinner so the page
 *   never flickers to the login redirect on a cold load.
 * - Once resolved, an unauthenticated visitor is sent to /login?next=<path>.
 * - An authenticated visitor sees the wrapped content.
 */
export default function RequireAuth({ children }: RequireAuthProps) {
  const session = useSession();
  const location = useLocation();

  if (session.status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-400">
        Loading…
      </div>
    );
  }

  if (session.status === "signed_out") {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return <>{children}</>;
}
