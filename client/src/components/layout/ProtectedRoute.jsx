import { Navigate } from "react-router";
import { getToken } from "../../lib/storage";

export default function ProtectedRoute({ children }) {
  const token = getToken();
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
