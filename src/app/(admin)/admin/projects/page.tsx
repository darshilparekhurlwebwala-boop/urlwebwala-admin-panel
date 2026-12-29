"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ImageUploader } from "@/components/common/ImageUploader";
import { FormField, SlugInput, TagInput, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { projectService } from "@/services/project.service";
import { clientService } from "@/services/client.service";
import type { Project } from "@/types/project.types";
import type { Client } from "@/types/client.types";

export default function ProjectsPage() {
  const notify = useToast();
  const [rows, setRows] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [confirm, setConfirm] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", description: "", clientId: "", category: "", coverImage: "", technologies: [] as string[], projectUrl: "", featured: false, status: "Draft" as "Published" | "Draft" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [projects, clientResponse] = await Promise.all([projectService.list(), clientService.list({ pageSize: 100 })]);
      setRows(Array.isArray(projects) ? projects : projects.items);
      setClients(Array.isArray(clientResponse) ? clientResponse : clientResponse.items);
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to load projects", "error"); setRows([]); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const openCreate = () => { setEditing(null); setForm({ title: "", slug: "", description: "", clientId: "", category: "", coverImage: "", technologies: [], projectUrl: "", featured: false, status: "Draft" }); setModal(true); };
  const openEdit = (project: Project) => { setEditing(project); setForm({ title: project.title ?? project.name, slug: project.slug ?? "", description: project.description, clientId: project.clientId ?? "", category: project.category ?? "", coverImage: project.coverImage ?? "", technologies: project.technologies ?? [], projectUrl: project.projectUrl ?? "", featured: !!project.featured, status: project.status ?? "Draft" }); setModal(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.description.trim()) { notify("Title, slug, and description are required", "error"); return; }
    setSaving(true);
    try {
      const body = { ...form, name: form.title };
      if (editing) await projectService.update(editing.id, body);
      else await projectService.create(body);
      notify(editing ? "Project updated" : "Project created", "success"); setModal(false); await load();
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to save project", "error"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Projects" subtitle="Manage portfolio projects and their public details." actions={<button type="button" onClick={openCreate} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ Add Project</button>} />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div>
      ) : rows.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {rows.map((row) => (
            <article key={row.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="relative grid h-44 place-items-center overflow-hidden bg-emerald-50">
                {row.coverImage ? <img src={row.coverImage} alt={row.title ?? row.name} className="h-full w-full object-cover" /> : <span className="text-4xl font-bold text-emerald-700">{row.title ?? row.name}</span>}
                <div className="absolute left-4 top-4"><StatusBadge status={row.status ?? "Draft"} /></div>
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-500">{row.category ?? "Project"}</span>
                  {row.featured && <span className="text-xs font-semibold text-red-600">Featured</span>}
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900">{row.title ?? row.name}</h2>
                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{row.description || "No description provided."}</p>
                {row.technologies?.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {row.technologies.map((technology) => <span key={technology} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">{technology}</span>)}
                  </div>
                ) : null}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  {row.projectUrl ? <a href={row.projectUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-red-600 hover:underline">Live URL ↗</a> : <span className="text-sm text-slate-400">No live URL</span>}
                  <div className="flex gap-2">
                    <button type="button" aria-label={`Edit ${row.title ?? row.name}`} onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
                    </button>
                    <button type="button" aria-label={`Delete ${row.title ?? row.name}`} onClick={() => setConfirm(row)} className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50">
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <p className="font-semibold text-slate-800">No projects</p>
          <p className="mt-1 text-sm text-slate-500">Add a project to show it on the website.</p>
        </div>
      )}
      <Modal open={modal} title={editing ? "Edit project" : "Create project"} onClose={() => setModal(false)} widthClass="max-w-3xl">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Project title" required htmlFor="title"><TextInput id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></FormField>
            <FormField label="Slug" required htmlFor="slug"><SlugInput title={form.title} value={form.slug} onChange={(slug) => setForm((current) => ({ ...current, slug }))} /></FormField>
          </div>
          <FormField label="Description" required htmlFor="description"><TextArea id="description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Client" htmlFor="client"><select id="client" value={form.clientId} onChange={(event) => setForm({ ...form, clientId: event.target.value })} className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"><option value="">Select client</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></FormField>
            <FormField label="Category" htmlFor="category"><TextInput id="category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></FormField>
          </div>
          <ImageUploader value={form.coverImage} onChange={(coverImage) => setForm({ ...form, coverImage })} label="Cover image" />
          <FormField label="Technologies"><TagInput value={form.technologies} onChange={(technologies) => setForm({ ...form, technologies })} placeholder="Technology and press Enter" /></FormField>
          <FormField label="Project URL" htmlFor="projectUrl"><TextInput id="projectUrl" type="url" value={form.projectUrl} onChange={(event) => setForm({ ...form, projectUrl: event.target.value })} placeholder="https://" /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured</label>
            <fieldset>
              <legend className="mb-1.5 block text-sm font-semibold text-slate-700">Status</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["Draft", "Published"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, status }))}
                    className={`h-10 rounded-lg border text-sm font-semibold transition ${
                      form.status === status
                        ? "border-red-600 bg-red-50 text-red-700"
                        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4"><button type="button" onClick={() => setModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save project"}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} title="Delete project" message={`Delete "${confirm?.title ?? confirm?.name ?? "this project"}"?`} onCancel={() => setConfirm(null)} onConfirm={async () => { if (!confirm) return; try { await projectService.remove(confirm.id); setConfirm(null); await load(); notify("Project deleted", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Unable to delete project", "error"); } }} />
    </div>
  );
}
