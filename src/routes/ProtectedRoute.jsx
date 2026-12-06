import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { homePathFor } from "./roleRedirect";

export default function ProtectedRoute({ allowedRole }) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return <p className="p-6 text-slate-500">جاري التحميل...</p>;
  }

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && role !== allowedRole)
    return <Navigate to={homePathFor(role)} replace />;

  return <Outlet />;
}