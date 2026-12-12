import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";

export default function GuestRoute() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin" : "/events"} replace />;
  }

  return <Outlet />;
}
