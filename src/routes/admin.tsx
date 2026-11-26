import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "../components/ui/sidebar";
import { AdminSidebar } from "../components/admin/AdminSidebar";
import { API_URL } from "../lib/api";
import { installAdminFetch } from "../lib/adminFetch";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const restore = installAdminFetch();
    // Dialogs and dropdowns render outside this page's tree, so the light admin theme goes on <html>
    document.documentElement.classList.add("theme-admin");
    const clear = () => {
      ["admin_auth", "user_auth", "user_token", "user_data"].forEach((k) => localStorage.removeItem(k));
    };
    const token = localStorage.getItem("user_token");
    if (!token || localStorage.getItem("admin_auth") !== "true") {
      setIsAuthenticated(false);
    } else {
      // The browser flag alone proves nothing: ask the server who this really is.
      fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((d) => {
          if (d?.success && d.user?.role === "admin") setIsAuthenticated(true);
          else { clear(); setIsAuthenticated(false); }
        })
        .catch(() => setIsAuthenticated(false));
    }
    return () => {
      restore();
      document.documentElement.classList.remove("theme-admin");
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated === false) navigate({ to: "/login" });
  }, [isAuthenticated, navigate]);

  if (isAuthenticated === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <SidebarProvider>
      <div className="theme-admin flex min-h-screen w-full bg-background/50">
        <AdminSidebar />
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-background">
          <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-4 mb-8 md:hidden">
              <SidebarTrigger className="h-10 w-10 border border-border bg-card shadow-sm" />
              <h1 className="font-display font-bold text-xl">OMS Admin</h1>
            </div>
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
