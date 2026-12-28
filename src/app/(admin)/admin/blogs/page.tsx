"use client";

import { FormEvent, useEffect, useState } from "react";
import { DataTable } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ImageUploader } from "@/components/common/ImageUploader";
import { FormField, SlugInput, TagInput, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { blogService } from "@/services/blog.service";
import type { Blog } from "@/types/blog.types";

function formatPublishedDate(value?: string) {
  if (!value) return "—";
  const dateOnly = value.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOnly);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : "—";
}

export default function BlogsPage() {
  const notify = useToast();
  const [rows, setRows] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Blog | null>(null);
  const [confirm, setConfirm] = useState<Blog | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    shortDescriptionTwo: "",
    content: "",
    authorName: "",
    category: "",
    tags: [] as string[],
    socialLinks: { twitter: "", facebook: "", pinterest: "", instagram: "" },
    commentsCount: 0,
    coverImage: "",
    publishedAt: "",
    published: false,
  });

  const load = async () => {
    setLoading(true);
    try {
      const response = await blogService.list({ page, search, status: status ? status.toLowerCase() : undefined, sortDirection });
      if (Array.isArray(response)) setRows(response);
      else {
        setRows(response.items);
        setTotalPages(response.totalPages);
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to load blogs", "error");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [page, search, status, sortDirection]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: "", slug: "", shortDescription: "", shortDescriptionTwo: "", content: "", authorName: "", category: "", tags: [], socialLinks: { twitter: "", facebook: "", pinterest: "", instagram: "" }, commentsCount: 0, coverImage: "", publishedAt: "", published: false });
    setModal(true);
  };
  const openEdit = (blog: Blog) => {
    setEditing(blog);
    setForm({
      title: blog.title,
      slug: blog.slug,
      shortDescription: blog.shortDescription ?? "",
      shortDescriptionTwo: blog.shortDescriptionTwo ?? "",
      content: blog.content,
      authorName: blog.authorName ?? "",
      category: blog.category ?? "",
      tags: blog.tags ?? [],
      socialLinks: {
        twitter: blog.socialLinks?.twitter ?? "",
        facebook: blog.socialLinks?.facebook ?? "",
        pinterest: blog.socialLinks?.pinterest ?? "",
        instagram: blog.socialLinks?.instagram ?? "",
      },
      commentsCount: blog.commentsCount ?? 0,
      coverImage: blog.coverImage ?? "",
      publishedAt: blog.publishedAt ? String(blog.publishedAt).slice(0, 10) : "",
      published: blog.published,
    });
    setModal(true);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.content.trim()) {
      notify("Title, slug, and content are required", "error");
      return;
    }
    if (!form.authorName.trim()) {
      notify("Author name is required", "error");
      return;
    }
    if (!form.category.trim()) {
      notify("Category is required", "error");
      return;
    }
    setSaving(true);
    try {
      if (editing) await blogService.update(editing.id, form);
      else await blogService.create(form);
      notify(editing ? "Blog updated" : "Blog created", "success");
      setModal(false);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to save blog", "error");
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!confirm) return;
    setDeleting(true);
    try {
      await blogService.remove(confirm.id);
      notify("Blog deleted", "success");
      setConfirm(null);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to delete blog", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader title="Blogs" subtitle="Create and manage website articles" breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Blogs" }]} actions={<button type="button" onClick={openCreate} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ New blog</button>} />
      <DataTable<Blog>
        columns={[
          { key: "title", header: "Title", sortable: true, render: (row) => <div><p className="font-semibold text-slate-900">{row.title}</p><p className="mt-0.5 max-w-md truncate text-xs text-slate-500">/{row.slug}</p></div> },
          { key: "author", header: "Author", render: (row) => <p className="font-semibold text-slate-800">{row.authorName ?? "Author"}</p> },
          { key: "category", header: "Category", render: (row) => row.category ? <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{row.category}</span> : "—" },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.published ? "Published" : "Draft"} /> },
          { key: "published", header: "Published date", render: (row) => <span>{row.published ? formatPublishedDate(row.publishedAt ?? row.updatedAt) : "—"}</span> },
          { key: "actions", header: "Actions", className: "text-right", render: (row) => (
            <div className="flex justify-end gap-2">
              <button type="button" aria-label={`Edit ${row.title}`} title="Edit" onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" aria-label={`Delete ${row.title}`} title="Delete" onClick={() => setConfirm(row)} className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
              </button>
            </div>
          ) },
        ]}
        rows={rows}
        loading={loading}
        searchValue={search}
        onSearchChange={(value) => { setSearch(value); setPage(1); }}
        searchPlaceholder="Search blog title..."
        filters={<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm outline-none"><option value="">All statuses</option><option value="Published">Published</option><option value="Draft">Draft</option></select>}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        rowKey={(row) => row.id}
        sortDirection={sortDirection}
        onSort={() => setSortDirection((value) => value === "asc" ? "desc" : "asc")}
      />
      <Modal open={modal} title={editing ? "Edit blog" : "Create blog"} onClose={() => setModal(false)} widthClass="max-w-4xl">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Title" required htmlFor="title"><TextInput id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Blog title" /></FormField>
            <FormField label="Slug" required hint="Generated automatically; you can override it." htmlFor="slug"><SlugInput title={form.title} value={form.slug} onChange={(slug) => setForm((current) => ({ ...current, slug }))} /></FormField>
          </div>
          <FormField label="Author name" required htmlFor="authorName"><TextInput id="authorName" value={form.authorName} onChange={(event) => setForm({ ...form, authorName: event.target.value })} placeholder="Author name" /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Category" required htmlFor="category">
              <select id="category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100">
                <option value="">Select category</option>
                {["Creative Agency", "Digital Agency", "Design Studio", "Freelancer Portfolio", "Personal Portfolio", "Startup Agency"].map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </FormField>
            <FormField label="Comment count" htmlFor="commentsCount"><TextInput id="commentsCount" type="number" min={0} value={form.commentsCount} onChange={(event) => setForm({ ...form, commentsCount: Math.max(0, Number(event.target.value)) })} /></FormField>
          </div>
          <FormField label="Tags" hint="Press Enter or comma to add multiple tags."><TagInput value={form.tags} onChange={(tags) => setForm({ ...form, tags })} placeholder="Business, Agency" /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Short description 1" htmlFor="shortDescription"><TextArea id="shortDescription" value={form.shortDescription} onChange={(event) => setForm({ ...form, shortDescription: event.target.value })} className="min-h-24" placeholder="First supporting paragraph" /></FormField>
            <FormField label="Short description 2" htmlFor="shortDescriptionTwo"><TextArea id="shortDescriptionTwo" value={form.shortDescriptionTwo} onChange={(event) => setForm({ ...form, shortDescriptionTwo: event.target.value })} className="min-h-24" placeholder="Second supporting paragraph" /></FormField>
          </div>
          <FormField label="Content" required htmlFor="content"><TextArea id="content" value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Twitter URL" htmlFor="twitter"><TextInput id="twitter" type="url" value={form.socialLinks.twitter} onChange={(event) => setForm({ ...form, socialLinks: { ...form.socialLinks, twitter: event.target.value } })} placeholder="https://twitter.com/username" /></FormField>
            <FormField label="Facebook URL" htmlFor="facebook"><TextInput id="facebook" type="url" value={form.socialLinks.facebook} onChange={(event) => setForm({ ...form, socialLinks: { ...form.socialLinks, facebook: event.target.value } })} placeholder="https://facebook.com/username" /></FormField>
            <FormField label="Pinterest URL" htmlFor="pinterest"><TextInput id="pinterest" type="url" value={form.socialLinks.pinterest} onChange={(event) => setForm({ ...form, socialLinks: { ...form.socialLinks, pinterest: event.target.value } })} placeholder="https://pinterest.com/username" /></FormField>
            <FormField label="Instagram URL" htmlFor="instagram"><TextInput id="instagram" type="url" value={form.socialLinks.instagram} onChange={(event) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: event.target.value } })} placeholder="https://instagram.com/username" /></FormField>
          </div>
          <ImageUploader value={form.coverImage} onChange={(coverImage) => setForm({ ...form, coverImage })} label="Cover image" />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="mt-7 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <input type="checkbox" checked={form.published} onChange={(event) => {
                const published = event.target.checked;
                const today = new Date();
                const publishedAt = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                setForm({ ...form, published, publishedAt: published ? (form.publishedAt || publishedAt) : form.publishedAt });
              }} /> Published
            </label>
            {form.published && (
              <FormField label="Published date" htmlFor="publishedAt">
                <TextInput id="publishedAt" type="date" value={form.publishedAt} onChange={(event) => setForm({ ...form, publishedAt: event.target.value })} />
              </FormField>
            )}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button type="button" onClick={() => setModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{saving ? "Saving..." : "Save blog"}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} title="Delete blog" message={`Delete "${confirm?.title ?? "this blog"}"? This action cannot be undone.`} confirmLabel="Delete" loading={deleting} onCancel={() => setConfirm(null)} onConfirm={remove} />
    </div>
  );
}
