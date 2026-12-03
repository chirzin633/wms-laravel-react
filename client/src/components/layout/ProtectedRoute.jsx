import { Navigate } from "react-router";
import { clearAuth, getStoredUser, getToken } from "../../lib/storage";

export default function ProtectedRoute({ children }) {
  const token = getToken();
  const user = getStoredUser();

  if (!token || !user) {
    clearAuth();
    return <Navigate to="/login" replace />;
  }

  return children;
}
