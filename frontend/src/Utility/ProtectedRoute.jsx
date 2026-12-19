import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

export const ProtectedRoutes = ({ children, allowedRoles = [] }) => {
  const location = useLocation();

  // Select only what you need — no new object references
  const isLoggedIn = useSelector((state) => state.auth?.isLoggedIn);
  const role = useSelector((state) => state.auth?.user?.userid?.role);

  // Not logged in - redirect to /login with return path
  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but role not allowed - redirect to home
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  // All good
  return children;
};