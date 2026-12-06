import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const currentRole = role ?? user?.role;
  const hasSidebar = currentRole !== "patient";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-primary-soft/40">
      {hasSidebar && (
        <Sidebar role={currentRole} open={open} onClose={() => setOpen(false)} />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          user={user}
          showMenu={hasSidebar}
          onMenuClick={() => setOpen(true)}
          onLogout={handleLogout}
        />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}