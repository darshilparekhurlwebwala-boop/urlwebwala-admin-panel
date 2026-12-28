"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { blogService } from "@/services/blog.service";
import { clientService } from "@/services/client.service";
import { projectService } from "@/services/project.service";
import { enquiryService } from "@/services/enquiry.service";
import type { Enquiry } from "@/types/enquiry.types";

export default function DashboardPage() {
  const [counts, setCounts] = useState({ blogs: 0, clients: 0, projects: 0, enquiries: 0 });
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [blogs, clients, projects, enquiryResponse] = await Promise.all([
          blogService.list({ pageSize: 1 }),
          clientService.list({ pageSize: 1 }),
          projectService.list({ pageSize: 1 }),
          enquiryService.list({ page: 1, pageSize: 5 }),
        ]);
        const count = (value: unknown) => Array.isArray(value) ? value.length : value && typeof value === "object" && "total" in value ? Number((value as { total: number }).total) : 0;
        setCounts({ blogs: count(blogs), clients: count(clients), projects: count(projects), enquiries: count(enquiryResponse) });
        setEnquiries(Array.isArray(enquiryResponse) ? enquiryResponse : enquiryResponse.items);
      } catch {
        setEnquiries([]);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const cards = [
    { label: "Blogs", value: counts.blogs, href: "/admin/blogs" },
    { label: "Clients", value: counts.clients, href: "/admin/clients" },
    { label: "Projects", value: counts.projects, href: "/admin/projects" },
    { label: "Enquiries", value: counts.enquiries, href: "/admin/enquiries" },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your website activity" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-xl border border-slate-200 bg-white p-5 hover:border-slate-300">
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{loading ? "—" : card.value}</p>
          </Link>
        ))}
      </div>
      <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">Recent enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold text-red-600 hover:text-red-700">View all</Link>
        </div>
        {loading ? (
          <div className="p-5"><div className="h-20 animate-pulse rounded-lg bg-slate-100" /></div>
        ) : enquiries.length ? (
          <div className="divide-y divide-slate-100">
            {enquiries.map((enquiry) => (
              <Link key={enquiry.id} href="/admin/enquiries" className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50">
                <div className="min-w-0"><p className="truncate font-semibold text-slate-800">{enquiry.name}</p><p className="truncate text-sm text-slate-500">{enquiry.subject ?? enquiry.email}</p></div>
                <StatusBadge status={enquiry.status} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center"><p className="font-semibold text-slate-800">No recent enquiries</p><p className="mt-1 text-sm text-slate-500">New submissions will appear here.</p></div>
        )}
      </section>
    </div>
  );
}
