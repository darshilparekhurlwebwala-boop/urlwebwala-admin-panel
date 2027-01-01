"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ImageUploader } from "@/components/common/ImageUploader";
import { FormField, SlugInput, TagInput, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { serviceService } from "@/services/service.service";
import type { Service } from "@/types/service.types";
import { firstValidationMessage, serviceFormSchema } from "@/lib/validation";

export default function ServicesPage() {
  const notify = useToast();
  const [rows, setRows] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [confirm, setConfirm] = useState<Service | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", slug: "", description: "", image: "", features: [] as string[], displayOrder: 0, active: true });

  const load = useCallback(async () => {
    setLoading(true);
    try { const response = await serviceService.list(); setRows(Array.isArray(response) ? response : response.items); }
    catch (error) { notify(error instanceof Error ? error.message : "Unable to load services", "error"); setRows([]); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const openCreate = () => { setEditing(null); setForm({ title: "", slug: "", description: "", image: "", features: [], displayOrder: rows.length + 1, active: true }); setModal(true); };
  const openEdit = (service: Service) => { setEditing(service); setForm({ title: service.title ?? service.name, slug: service.slug ?? "", description: service.description || service.fullDescription || "", image: service.image ?? "", features: service.features ?? [], displayOrder: service.displayOrder ?? 0, active: service.active !== false }); setModal(true); };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = serviceFormSchema.safeParse(form);
    if (!parsed.success) { notify(firstValidationMessage(parsed.error), "error"); return; }
    setSaving(true);
    try {
      const body = { ...form, title: parsed.data.title, slug: parsed.data.slug, description: parsed.data.description, name: parsed.data.title, fullDescription: parsed.data.description };
      if (editing) await serviceService.update(editing.id, body);
      else await serviceService.create(body);
      notify(editing ? "Service updated" : "Service created", "success"); setModal(false); await load();
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to save service", "error"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Services" subtitle="Define the agency services and feature highlights shown publicly." actions={<button type="button" onClick={openCreate} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ Add Service</button>} />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : rows.length ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {rows.map((row) => (
            <article key={row.id} className="flex min-h-72 flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-red-50 text-red-600">
                  {row.image ? <img src={row.image} alt="" className="h-full w-full object-cover" /> : (
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 6-5 6 5 6M16 6l5 6-5 6M14 4l-4 16" /></svg>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-slate-900">{row.title ?? row.name}</h2>
                  <p className="mt-1 truncate text-xs text-slate-500">Order #{row.displayOrder ?? 0} / {row.slug ? `/${row.slug}` : "service"}</p>
                </div>
                <StatusBadge status={row.active !== false ? "Active" : "Inactive"} />
              </div>

              <p className="mt-5 min-h-12 text-sm leading-6 text-slate-600">{row.description || row.fullDescription || "No description provided."}</p>

              {row.features?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {row.features.map((feature) => (
                    <span key={feature} className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">{feature}</span>
                  ))}
                </div>
              ) : null}

              <div className="mt-auto flex justify-end gap-2 pt-5">
                <button type="button" aria-label={`Edit ${row.title ?? row.name}`} onClick={() => openEdit(row)} className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
                  Edit
                </button>
                <button type="button" aria-label={`Delete ${row.title ?? row.name}`} onClick={() => setConfirm(row)} className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-600 hover:bg-red-50">
                  <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <p className="font-semibold text-slate-800">No services</p>
          <p className="mt-1 text-sm text-slate-500">Add a service to show it on the website.</p>
        </div>
      )}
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
