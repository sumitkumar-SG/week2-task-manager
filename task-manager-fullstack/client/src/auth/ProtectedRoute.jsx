import { Navigate } from "react-router-dom";

import { useAuth } from "./AuthContext.jsx";

/**
 * Guards routes that require authentication. While the initial token check runs
 * we show nothing; once resolved, unauthenticated users are redirected to
 * /login and authenticated users see the protected content.
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="centered">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
