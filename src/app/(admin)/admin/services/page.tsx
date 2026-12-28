"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ImageUploader } from "@/components/common/ImageUploader";
import { FormField, SlugInput, TagInput, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { serviceService } from "@/services/service.service";
import type { Service } from "@/types/service.types";

export default function ServicesPage() {
  const notify = useToast();
  const [rows, setRows] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [confirm, setConfirm] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", description: "", image: "", features: [] as string[], displayOrder: 0, active: true });

  const load = async () => {
    setLoading(true);
    try { const response = await serviceService.list({ search }); setRows(Array.isArray(response) ? response : response.items); }
    catch (error) { notify(error instanceof Error ? error.message : "Unable to load services", "error"); setRows([]); }
    finally { setLoading(false); }
  };
  useEffect(() => { const timeout = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timeout); }, [search]);

  const openCreate = () => { setEditing(null); setForm({ title: "", slug: "", description: "", image: "", features: [], displayOrder: rows.length + 1, active: true }); setModal(true); };
  const openEdit = (service: Service) => { setEditing(service); setForm({ title: service.title ?? service.name, slug: service.slug ?? "", description: service.description || service.fullDescription || "", image: service.image ?? "", features: service.features ?? [], displayOrder: service.displayOrder ?? 0, active: service.active !== false }); setModal(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.description.trim()) { notify("Title, slug, and description are required", "error"); return; }
    setSaving(true);
    try {
      const body = { ...form, name: form.title, fullDescription: form.description };
      if (editing) await serviceService.update(editing.id, body);
      else await serviceService.create(body);
      notify(editing ? "Service updated" : "Service created", "success"); setModal(false); await load();
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to save service", "error"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Services" subtitle="Manage your service offerings" breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Services" }]} actions={<button type="button" onClick={openCreate} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ New service</button>} />
      <DataTable<Service>
        columns={[
          { key: "title", header: "Service", render: (row) => <div className="flex items-center gap-3">{row.image ? <img src={row.image} alt="" className="h-9 w-9 rounded-lg object-cover" /> : <span className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-600">◇</span>}<div><p className="font-semibold text-slate-900">{row.title ?? row.name}</p><p className="text-xs text-slate-500">/{row.slug ?? ""}</p></div></div> },
          { key: "order", header: "Order", render: (row) => row.displayOrder ?? 0 },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.active !== false ? "Active" : "Inactive"} /> },
          { key: "actions", header: "Actions", className: "text-right", render: (row) => (
            <div className="flex justify-end gap-2">
              <button type="button" aria-label={`Edit ${row.title ?? row.name}`} title="Edit" onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" aria-label={`Delete ${row.title ?? row.name}`} title="Delete" onClick={() => setConfirm(row)} className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
              </button>
            </div>
          ) },
        ]}
        rows={rows} loading={loading} searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search services..." rowKey={(row) => row.id}
      />
      <Modal open={modal} title={editing ? "Edit service" : "Create service"} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Service title" required htmlFor="title"><TextInput id="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></FormField>
            <FormField label="Slug" required htmlFor="slug"><SlugInput title={form.title} value={form.slug} onChange={(slug) => setForm((current) => ({ ...current, slug }))} /></FormField>
          </div>
          <FormField label="Description" required htmlFor="description"><TextArea id="description" className="min-h-32" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></FormField>
          <ImageUploader value={form.image} onChange={(image) => setForm({ ...form, image })} label="Icon or image" />
          <FormField label="Features"><TagInput value={form.features} onChange={(features) => setForm({ ...form, features })} placeholder="Feature and press Enter" /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Display order" htmlFor="order"><TextInput id="order" type="number" min={0} value={form.displayOrder} onChange={(event) => setForm({ ...form, displayOrder: Number(event.target.value) })} /></FormField>
            <label className="mt-7 flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Active</label>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4"><button type="button" onClick={() => setModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save service"}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} title="Delete service" message={`Delete "${confirm?.title ?? confirm?.name ?? "this service"}"?`} onCancel={() => setConfirm(null)} onConfirm={async () => { if (!confirm) return; try { await serviceService.remove(confirm.id); setConfirm(null); await load(); notify("Service deleted", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Unable to delete service", "error"); } }} />
    </div>
  );
}
