"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { FormField, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { clientService } from "@/services/client.service";
import type { Client } from "@/types/client.types";

const clientLogoColors = ["bg-red-100 text-red-700", "bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-violet-100 text-violet-700"];

function clientInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function ClientsPage() {
  const notify = useToast();
  const [rows, setRows] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [confirm, setConfirm] = useState<Client | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoMode, setLogoMode] = useState<"url" | "file">("url");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [form, setForm] = useState({
    name: "",
    logoUrl: "",
    altText: "",
    link: "",
    status: "active" as "active" | "inactive",
    industry: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const response = await clientService.list({ search });
      setRows(Array.isArray(response) ? response : response.items);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to load clients", "error");
      setRows([]);
    } finally { setLoading(false); }
  };
  useEffect(() => { const timeout = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timeout); }, [search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", logoUrl: "", altText: "", link: "", status: "active", industry: "" });
    setLogoMode("url");
    setLogoFile(null);
    setLogoPreview("");
    setModal(true);
  };
  const openEdit = (client: Client) => {
    setEditing(client);
    setForm({
      name: client.name,
      logoUrl: client.logoUrl ?? client.logo ?? "",
      altText: client.altText ?? client.name,
      link: client.link ?? client.website ?? "",
      status: client.status ?? (client.active !== false ? "active" : "inactive"),
      industry: client.industry ?? "",
    });
    setLogoMode("url");
    setLogoFile(null);
    setLogoPreview(client.logoUrl ?? client.logo ?? "");
    setModal(true);
  };
  const moveClient = async (row: Client, direction: -1 | 1) => {
    const currentIndex = rows.findIndex((item) => item.id === row.id);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= rows.length) return;

    const reordered = [...rows];
    [reordered[currentIndex], reordered[targetIndex]] = [reordered[targetIndex], reordered[currentIndex]];
    setRows(reordered);
    try {
      await Promise.all([
        clientService.update(reordered[currentIndex].id, { displayOrder: currentIndex + 1 }),
        clientService.update(reordered[targetIndex].id, { displayOrder: targetIndex + 1 }),
      ]);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to update client order", "error");
      await load();
    }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) { notify("Company name is required", "error"); return; }
    if (logoMode === "url" && !form.logoUrl.trim()) { notify("Logo URL is required", "error"); return; }
    if (logoMode === "file" && !logoFile && !logoPreview) { notify("Please choose a logo file", "error"); return; }
    if (!form.altText.trim()) { notify("Alt text is required", "error"); return; }
    if (!form.link.trim()) { notify("Client link is required", "error"); return; }
    if (!form.industry.trim()) { notify("Industry is required", "error"); return; }
    setSaving(true);
    try {
      let logoUrl = form.logoUrl.trim();
      if (logoMode === "file" && logoFile) {
        logoUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Unable to read the selected logo"));
          reader.readAsDataURL(logoFile);
        });
      }
      const payload = {
        ...form,
        name: form.name.trim(),
        logoUrl,
        altText: form.altText.trim(),
        link: form.link.trim(),
        industry: form.industry.trim(),
      };
      if (editing) await clientService.update(editing.id, payload);
      else await clientService.create(payload);
      notify(editing ? "Client updated" : "Client created", "success");
      setModal(false);
      await load();
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to save client", "error"); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Clients" subtitle="Manage client logos, industries, and display ordering." actions={<button type="button" onClick={openCreate} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ Add Client</button>} />
      <DataTable<Client>
        columns={[
          { key: "displayOrder", header: "Order", className: "w-28", render: (row) => {
            const index = rows.findIndex((item) => item.id === row.id);
            return (
              <div className="flex items-center gap-3">
                <span className="w-3 font-medium text-slate-700">{index + 1}</span>
                <div className="flex flex-col">
                  <button type="button" aria-label={`Move ${row.name} up`} title="Move up" disabled={index === 0} onClick={() => void moveClient(row, -1)} className="grid h-4 w-5 place-items-center text-slate-400 hover:text-slate-700 disabled:cursor-default disabled:opacity-25">↑</button>
                  <button type="button" aria-label={`Move ${row.name} down`} title="Move down" disabled={index === rows.length - 1} onClick={() => void moveClient(row, 1)} className="grid h-4 w-5 place-items-center text-slate-400 hover:text-slate-700 disabled:cursor-default disabled:opacity-25">↓</button>
                </div>
              </div>
            );
          } },
          { key: "name", header: "Client", render: (row) => <div className="flex items-center gap-3">{(row.logoUrl || row.logo) ? <img src={row.logoUrl ?? row.logo} alt={row.altText ?? row.name} className="h-9 w-9 rounded-lg border border-slate-200 object-cover" /> : <span className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-bold ${clientLogoColors[Math.abs(row.name.charCodeAt(0) + row.name.length) % clientLogoColors.length]}`}>{clientInitials(row.name)}</span>}<span className="font-semibold text-slate-900">{row.name}</span></div> },
          { key: "industry", header: "Industry", render: (row) => row.industry || "—" },
          { key: "link", header: "Website", render: (row) => (row.link || row.website) ? <a href={row.link ?? row.website} target="_blank" rel="noreferrer" className="font-medium text-red-600 hover:underline">Visit <span aria-hidden="true">↗</span></a> : "—" },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={(row.status ?? (row.active !== false ? "active" : "inactive")) === "active" ? "Active" : "Inactive"} /> },
          { key: "actions", header: "Actions", className: "text-right", render: (row) => (
            <div className="flex justify-end gap-2">
              <button type="button" aria-label={`Edit ${row.name}`} title="Edit" onClick={() => openEdit(row)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" aria-label={`Delete ${row.name}`} title="Delete" onClick={() => setConfirm(row)} className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
              </button>
            </div>
          ) },
        ]}
        rows={rows} loading={loading} searchValue={search} onSearchChange={setSearch} searchPlaceholder="Search clients or industry..." searchClassName="sm:w-[440px]" rowClassName="h-[72px]" rowKey={(row) => row.id}
      />
      <Modal open={modal} title={editing ? "Edit client" : "Create client"} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Client / Company Name" required htmlFor="name"><TextInput id="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Client / Company name" /></FormField>
            <FormField label="Industry" htmlFor="industry"><TextInput id="industry" value={form.industry} onChange={(event) => setForm({ ...form, industry: event.target.value })} /></FormField>
          </div>
          <FormField label="Logo" required htmlFor="logoUrl">
            <div className="mb-3 flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              <button type="button" onClick={() => setLogoMode("url")} className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${logoMode === "url" ? "bg-white text-red-600 shadow-sm" : "text-slate-500"}`}>Logo URL</button>
              <button type="button" onClick={() => setLogoMode("file")} className={`flex-1 rounded-md px-3 py-2 text-sm font-semibold transition ${logoMode === "file" ? "bg-white text-red-600 shadow-sm" : "text-slate-500"}`}>Choose from files</button>
            </div>
            {logoMode === "url" ? (
              <TextInput id="logoUrl" type="url" value={form.logoUrl} onChange={(event) => setForm({ ...form, logoUrl: event.target.value })} placeholder="https://example.com/logo.png" />
            ) : (
              <label htmlFor="logoFile" className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-red-300">
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo preview" className="h-20 max-w-48 rounded object-contain" />
                ) : (
                  <>
                    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mb-2 text-slate-400"><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>
                    <span className="text-sm font-semibold text-slate-700">Choose a logo image</span>
                    <span className="mt-1 text-xs text-slate-500">PNG, JPG, SVG or WebP</span>
                  </>
                )}
                <input
                  id="logoFile"
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setLogoFile(file);
                    setLogoPreview(file ? URL.createObjectURL(file) : "");
                  }}
                />
              </label>
            )}
          </FormField>
          <FormField label="Alt text" required htmlFor="altText"><TextInput id="altText" value={form.altText} onChange={(event) => setForm({ ...form, altText: event.target.value })} placeholder="Descriptive logo text" /></FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Link" required htmlFor="link"><TextInput id="link" type="url" value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="https://" /></FormField>
            <FormField label="Status" required htmlFor="status">
              <select id="status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as "active" | "inactive" })} className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4"><button type="button" onClick={() => setModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Cancel</button><button type="submit" disabled={saving} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Save client"}</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!confirm} title="Delete client" message={`Delete "${confirm?.name ?? "this client"}"?`} loading={false} confirmLabel="Delete" onCancel={() => setConfirm(null)} onConfirm={async () => { if (!confirm) return; try { await clientService.remove(confirm.id); setConfirm(null); await load(); notify("Client deleted", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Unable to delete client", "error"); } }} />
    </div>
  );
}
