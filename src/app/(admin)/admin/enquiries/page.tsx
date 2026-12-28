"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { FormField, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { enquiryService } from "@/services/enquiry.service";
import type { Enquiry } from "@/types/enquiry.types";

export default function EnquiriesPage() {
  const notify = useToast();
  const enquiryStatuses: Enquiry["status"][] = ["New", "Contacted", "In Progress", "Closed"];
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirm, setConfirm] = useState<Enquiry | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", phone: "", message: "", status: "New" as Enquiry["status"] });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const response = await enquiryService.list({ page, search, status: status || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined });
      if (Array.isArray(response)) setRows(response);
      else { setRows(response.items); setTotalPages(response.totalPages); }
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to load enquiries", "error"); setRows([]); }
    finally { setLoading(false); }
  };
  useEffect(() => { const timeout = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timeout); }, [search, status, dateFrom, dateTo, page]);

  const open = (enquiry: Enquiry) => { setSelected(enquiry); setNotes(enquiry.notes ?? ""); };
  const updateStatus = async (value: Enquiry["status"]) => {
    if (!selected) return;
    setSavingStatus(true);
    try {
      const updated = await enquiryService.updateStatus(selected.id, value);
      setSelected(updated ?? { ...selected, status: value });
      await load();
      notify("Enquiry status updated", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to update status", "error"); }
    finally { setSavingStatus(false); }
  };
  const saveNotes = async () => {
    if (!selected) return;
    try { await enquiryService.updateNotes(selected.id, notes); notify("Internal notes saved", "success"); await load(); }
    catch (error) { notify(error instanceof Error ? error.message : "Unable to save notes", "error"); }
  };

  const updateRowStatus = async (id: string, value: Enquiry["status"]) => {
    try {
      await enquiryService.updateStatus(id, value);
      setRows((current) => current.map((row) => row.id === id ? { ...row, status: value } : row));
      if (selected?.id === id) setSelected((current) => current ? { ...current, status: value } : current);
      notify("Enquiry status updated", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to update status", "error");
    }
  };

  const resetForm = () => {
    setForm({ name: "", email: "", subject: "", phone: "", message: "", status: "New" });
    setFormErrors({});
  };

  const closeCreate = () => {
    if (creating) return;
    setCreateOpen(false);
    resetForm();
  };

  const createEnquiry = async () => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = "Name is required.";
    if (!form.email.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Enter a valid email.";
    if (!form.subject.trim()) errors.subject = "Subject is required.";
    if (!form.phone.trim()) errors.phone = "Phone number is required.";
    if (!form.message.trim()) errors.message = "Message is required.";
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    setCreating(true);
    try {
      await enquiryService.create({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
        status: form.status,
      });
      setCreateOpen(false);
      resetForm();
      await load();
      notify("Enquiry created", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to create enquiry", "error");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Enquiries"
        subtitle="Review and respond to website enquiries"
        breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Enquiries" }]}
        actions={<button type="button" onClick={() => setCreateOpen(true)} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ New enquiry</button>}
      />
      <DataTable<Enquiry>
        columns={[
          { key: "name", header: "Name", render: (row) => <button type="button" onClick={() => open(row)} className="text-left"><p className="font-semibold text-slate-900 hover:text-red-600">{row.name}</p><p className="text-xs text-slate-500">{row.email}</p></button> },
          { key: "subject", header: "Subject", render: (row) => row.subject ?? "—" },
          { key: "status", header: "Status", render: (row) => (
            <select
              aria-label={`Status for ${row.name}`}
              value={row.status}
              onChange={(event) => void updateRowStatus(row.id, event.target.value as Enquiry["status"])}
              className={`h-8 rounded-full border px-2.5 text-xs font-semibold outline-none ${
                row.status === "New" ? "border-blue-200 bg-blue-50 text-blue-700" :
                row.status === "Contacted" ? "border-orange-200 bg-orange-50 text-orange-700" :
                row.status === "In Progress" ? "border-violet-200 bg-violet-50 text-violet-700" :
                "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {enquiryStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          ) },
          { key: "date", header: "Date", render: (row) => row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—" },
          { key: "actions", header: "Actions", className: "text-right", render: (row) => (
            <div className="flex justify-end gap-2">
              <button type="button" aria-label={`Edit ${row.name}`} title="Edit" onClick={() => open(row)} className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg>
              </button>
              <button type="button" aria-label={`Delete enquiry from ${row.name}`} title="Delete" onClick={() => setConfirm(row)} className="grid h-9 w-9 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7" /></svg>
              </button>
            </div>
          ) },
        ]}
        rows={rows} loading={loading} searchValue={search} onSearchChange={(value) => { setSearch(value); setPage(1); }} searchPlaceholder="Search name or email..."
        filters={<><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm"><option value="">All statuses</option>{(["New", "Contacted", "In Progress", "Closed"] as const).map((item) => <option key={item}>{item}</option>)}</select><input type="date" aria-label="From date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /><input type="date" aria-label="To date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></>}
        page={page} totalPages={totalPages} onPageChange={setPage} rowKey={(row) => row.id}
      />
      <Modal open={!!selected} title="Enquiry details" onClose={() => setSelected(null)} drawer>
        {selected && (
          <div className="space-y-5">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">From</p><p className="mt-1 font-semibold text-slate-900">{selected.name}</p><a href={`mailto:${selected.email}`} className="text-sm text-red-600">{selected.email}</a>{selected.phone && <p className="mt-1 text-sm text-slate-600">{selected.phone}</p>}</div>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</p><p className="mt-1 text-sm text-slate-800">{selected.subject ?? "—"}</p></div>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Message</p><p className="mt-2 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">{selected.message}</p></div>
            <FormField label="Status" htmlFor="enquiry-status"><select id="enquiry-status" value={selected.status} disabled={savingStatus} onChange={(event) => void updateStatus(event.target.value as Enquiry["status"])} className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"><option>New</option><option>Contacted</option><option>In Progress</option><option>Closed</option></select></FormField>
            <FormField label="Internal notes" htmlFor="notes"><TextArea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} /></FormField>
            <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-4"><button type="button" onClick={() => setConfirm(selected)} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600">Delete / archive</button><button type="button" onClick={saveNotes} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save notes</button></div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!confirm} title="Delete enquiry" message={`Delete the enquiry from "${confirm?.name ?? "this sender"}"?`} onCancel={() => setConfirm(null)} onConfirm={async () => { if (!confirm) return; try { await enquiryService.remove(confirm.id); setConfirm(null); setSelected(null); await load(); notify("Enquiry deleted", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Unable to delete enquiry", "error"); } }} />
      <Modal open={createOpen} title="Create enquiry" onClose={closeCreate} widthClass="max-w-2xl">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Name" required htmlFor="enquiry-name" error={formErrors.name}>
              <TextInput id="enquiry-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Enter Name" />
            </FormField>
            <FormField label="Email" required htmlFor="enquiry-email" error={formErrors.email}>
              <TextInput id="enquiry-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Enter Email" />
            </FormField>
            <FormField label="Subject" required htmlFor="enquiry-subject" error={formErrors.subject}>
              <TextInput id="enquiry-subject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} placeholder="Enter Subject" />
            </FormField>
            <FormField label="Phone" required htmlFor="enquiry-phone" error={formErrors.phone}>
              <TextInput id="enquiry-phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Enter Phone" />
            </FormField>
            <FormField label="Status" required htmlFor="enquiry-status-create">
              <select
                id="enquiry-status-create"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as Enquiry["status"] })}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              >
                {enquiryStatuses.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </FormField>
          </div>
          <FormField label="Message" required htmlFor="enquiry-message" error={formErrors.message}>
            <TextArea id="enquiry-message" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Enter Message" className="min-h-36" />
          </FormField>
          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button type="button" onClick={resetForm} disabled={creating} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50">Reset</button>
            <button type="button" onClick={createEnquiry} disabled={creating} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{creating ? "Sending..." : "Send Message"}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
