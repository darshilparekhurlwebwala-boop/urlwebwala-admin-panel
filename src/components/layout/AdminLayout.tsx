"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppSidebar } from "@/components/layout/AppSidebar";

export function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  const [ready, setReady] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("urlwebwala_admin_token");
    if (!token) {
      localStorage.setItem("urlwebwala_admin_token", "demo-admin-session");
      localStorage.setItem(
        "urlwebwala_admin_user",
        JSON.stringify({
          id: "demo-admin",
          name: "Admin",
          email: "admin@urlwebwala.com",
          role: "admin",
        }),
      );
      const timer = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!ready) {
    return <div className="grid min-h-screen place-items-center bg-slate-100"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-red-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] lg:flex">
      <AppSidebar open={mobileOpen} collapsed={collapsed} onClose={() => setMobileOpen(false)} onToggle={() => setCollapsed((value) => !value)} />
      <div className="min-w-0 flex-1">
        <AppHeader onMenu={() => setMobileOpen(true)} />
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
