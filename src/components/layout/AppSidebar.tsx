"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { enquiryService } from "@/services/enquiry.service";
import type { Enquiry } from "@/types/enquiry.types";

type IconName = "dashboard" | "blogs" | "clients" | "services" | "projects" | "enquiries";

function NavIcon({ name }: { name: IconName }) {
  const commonProps = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...commonProps}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "blogs":
      return (
        <svg {...commonProps}>
          <path d="M6 3h12a1 1 0 0 1 1 1v16H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
          <path d="M8 7h8M8 11h8M8 15h5" />
        </svg>
      );
    case "clients":
      return (
        <svg {...commonProps}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3.5 19v-1.5A4.5 4.5 0 0 1 8 13h2a4.5 4.5 0 0 1 4.5 4.5V19" />
          <circle cx="17" cy="9" r="2.5" />
          <path d="M15.5 14h1.5a4 4 0 0 1 4 4v1" />
        </svg>
      );
    case "services":
      return (
        <svg {...commonProps}>
          <path d="M12 3 21 8l-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
      );
    case "projects":
      return (
        <svg {...commonProps}>
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
          <path d="M3 10h18" />
        </svg>
      );
    case "enquiries":
      return (
        <svg {...commonProps}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m4 7 8 6 8-6" />
        </svg>
      );
  }
}

const items = [
  { label: "Dashboard", href: "/admin", icon: "dashboard" as IconName },
  { label: "Blogs", href: "/admin/blogs", icon: "blogs" as IconName },
  { label: "Clients", href: "/admin/clients", icon: "clients" as IconName },
  { label: "Services", href: "/admin/services", icon: "services" as IconName },
  { label: "Projects", href: "/admin/projects", icon: "projects" as IconName },
  { label: "Enquiries", href: "/admin/enquiries", icon: "enquiries" as IconName },
];

export function AppSidebar({
  open,
  collapsed,
  onClose,
  onToggle,
}: {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const [newEnquiries, setNewEnquiries] = useState(0);

  const loadEnquiryCount = useCallback(async () => {
    try {
      const response = await enquiryService.list();
      const enquiries = Array.isArray(response) ? response : response.items;
      setNewEnquiries(enquiries.filter((enquiry: Enquiry) => enquiry.status === "New").length);
    } catch {
      setNewEnquiries(0);
    }
  }, []);

  useEffect(() => {
    void loadEnquiryCount();
    const interval = window.setInterval(() => void loadEnquiryCount(), 30000);
    window.addEventListener("enquiries-changed", loadEnquiryCount);
    window.addEventListener("focus", loadEnquiryCount);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("enquiries-changed", loadEnquiryCount);
      window.removeEventListener("focus", loadEnquiryCount);
    };
  }, [loadEnquiryCount]);

  return (
    <>
      {open && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all lg:sticky lg:top-0 lg:h-screen ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} ${collapsed ? "lg:w-[76px]" : "lg:w-60"} w-60`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link href="/admin" className="flex items-center gap-2 overflow-hidden">
            <img
              src={collapsed ? "/image/u-logo.png" : "/image/logo.webp"}
              alt="URLWEBWALA"
              className={collapsed ? "h-9 w-9 shrink-0 object-contain" : "h-9 w-auto shrink-0 object-contain"}
            />
          </Link>
          <button type="button" onClick={onToggle} aria-label="Collapse sidebar" className="hidden h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:grid">‹</button>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
          {!collapsed && <p className="mb-2 px-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Menu</p>}
          {items.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={collapsed ? item.label : undefined}
                className={`group flex h-11 items-center gap-3 rounded-lg border px-3 text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "border-red-100 bg-white text-red-700 shadow-[0_4px_12px_rgba(220,38,38,0.08)]"
                    : "border-transparent text-slate-600 hover:border-red-100 hover:bg-white hover:text-red-700 hover:shadow-[0_3px_10px_rgba(220,38,38,0.06)]"
                } ${collapsed ? "lg:justify-center" : ""}`}
              >
                <span className="grid w-5 place-items-center"><NavIcon name={item.icon} /></span>
                {!collapsed && <span className="flex-1">{item.label}</span>}
                {!collapsed && item.href === "/admin/enquiries" && newEnquiries > 0 && (
                  <span className="grid h-6 min-w-6 place-items-center rounded-full bg-red-600 px-1.5 text-xs font-bold text-white">{newEnquiries}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
