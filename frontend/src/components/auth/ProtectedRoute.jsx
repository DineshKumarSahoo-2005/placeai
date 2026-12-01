import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  // Check authentication
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role authorization
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    switch (user.role) {
      case "student":
        return <Navigate to="/student/dashboard" replace />;

      case "company":
        return <Navigate to="/company/dashboard" replace />;

      case "admin":
        return <Navigate to="/admin/dashboard" replace />;

      case "interviewer":
        return <Navigate to="/interviewer/dashboard" replace />;

      default:
        return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
}
