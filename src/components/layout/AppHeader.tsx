"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clearSession, getSessionUser } from "@/services/auth.service";

export function AppHeader({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const user = getSessionUser();

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, []);

  const logout = () => {
    clearSession();
    window.location.href = "/login";
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onMenu} aria-label="Open navigation" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 lg:hidden">☰</button>
        <p className="text-sm font-semibold text-slate-800">
          Hello, <span className="text-slate-900">{user?.name ?? "Admin"}</span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Notifications" className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-red-600" />
        </button>
        <div ref={menuRef} className="relative">
          <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex h-11 items-center gap-2 rounded-lg px-2 hover:bg-slate-50">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-red-600 text-xs font-bold text-white">
              {(user?.name ?? "Admin").slice(0, 2).toUpperCase()}
            </span>
            <span className="hidden text-sm font-semibold text-slate-800 sm:block">{user?.name ?? "Admin"}</span>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`hidden text-slate-500 transition-transform sm:block ${open ? "rotate-180" : ""}`}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="font-semibold text-slate-900">{user?.name ?? "Admin"}</p>
                <p className="mt-0.5 text-xs text-slate-500">{user?.email ?? "admin@urlwebwala.com"}</p>
              </div>
              <div className="p-2">
                <Link href="/admin" onClick={() => setOpen(false)} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                  Dashboard Overview
                </Link>
                <Link href="/admin/enquiries" onClick={() => setOpen(false)} className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" />
                  </svg>
                  View Enquiries
                </Link>
              </div>
              <div className="border-t border-slate-100 p-2">
                <button type="button" onClick={logout} className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 17l5-5-5-5M15 12H3M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
