"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { DataTable } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Modal } from "@/components/common/Modal";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { FormField, StatusSelect, TextArea, TextInput } from "@/components/common/FormControls";
import { useToast } from "@/components/common/Toast";
import { enquiryService } from "@/services/enquiry.service";
import type { Enquiry } from "@/types/enquiry.types";
import { enquiryFormSchema, firstValidationMessage, validationFieldErrors } from "@/lib/validation";

export default function EnquiriesPage() {
  const notify = useToast();
  const enquiryStatuses: Enquiry["status"][] = ["New", "Contacted", "In Progress", "Closed", "Cancelled / On Hold"];
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<Enquiry["status"]>("New");
  const [notes, setNotes] = useState("");
  const [savingStatus, setSavingStatus] = useState(false);
  const [confirm, setConfirm] = useState<Enquiry | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", phone: "", message: "", status: "New" as Enquiry["status"] });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await enquiryService.list({ page, search, status: status || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined });
      if (Array.isArray(response)) setRows(response);
      else { setRows(response.items); setTotalPages(response.totalPages); }
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to load enquiries", "error"); setRows([]); }
    finally { setLoading(false); }
  }, [dateFrom, dateTo, notify, page, search, status]);
  useEffect(() => { const timeout = window.setTimeout(() => void load(), 250); return () => window.clearTimeout(timeout); }, [load]);

  const open = (enquiry: Enquiry) => {
    setSelected(enquiry);
    setSelectedStatus(enquiry.status);
    setNotes(enquiry.notes ?? "");
  };
  const updateStatus = async () => {
    if (!selected) return;
    setSavingStatus(true);
    try {
      const updated = await enquiryService.updateStatus(selected.id, selectedStatus);
      setSelected(updated ?? { ...selected, status: selectedStatus });
      await load();
      notify("Enquiry status updated", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Unable to update status", "error"); }
    finally { setSavingStatus(false); }
  };
  const saveNotes = async () => {
    if (!selected) return;
    try {
      await enquiryService.updateNotes(selected.id, notes);
      notify("Internal notes saved", "success");
      await load();
      setSelected(null);
    }
    catch (error) { notify(error instanceof Error ? error.message : "Unable to save notes", "error"); }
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
    const parsed = enquiryFormSchema.safeParse(form);
    if (!parsed.success) {
      setFormErrors(validationFieldErrors(parsed.error));
      notify(firstValidationMessage(parsed.error), "error");
      return;
    }

    setCreating(true);
    try {
      await enquiryService.create({
        ...parsed.data,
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
        subtitle="Review and respond to website enquiries."
        actions={<button type="button" onClick={() => setCreateOpen(true)} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">+ New Enquiry</button>}
      />
      <DataTable<Enquiry>
        columns={[
          { key: "name", header: "Name", render: (row) => <p className="font-semibold text-slate-900">{row.name}</p> },
          { key: "email", header: "Email", render: (row) => <span className="text-slate-600">{row.email}</span> },
          { key: "subject", header: "Subject", render: (row) => row.subject ?? "—" },
          { key: "date", header: "Date", render: (row) => row.createdAt ? new Date(row.createdAt).toISOString().slice(0, 10) : "—" },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
          { key: "actions", header: "Action", className: "text-right", render: (row) => <div className="flex justify-end"><button type="button" onClick={() => open(row)} className="rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:border-red-300 hover:bg-red-50">View Details</button></div> },
        ]}
        rows={rows} loading={loading} searchValue={search} onSearchChange={(value) => { setSearch(value); setPage(1); }} searchPlaceholder="Search name or email..."
        filters={<><StatusSelect value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} options={[{ value: "", label: "All Status" }, ...enquiryStatuses.map((item) => ({ value: item }))]} /><label className="flex items-center gap-2 text-sm text-slate-600"><span>From</span><input type="date" aria-label="From date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></label><label className="flex items-center gap-2 text-sm text-slate-600"><span>To</span><input type="date" aria-label="To date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-300 px-3 text-sm" /></label></>}
        page={page} totalPages={totalPages} onPageChange={setPage} rowKey={(row) => row.id}
      />
      <Modal open={!!selected} title={selected ? `Enquiry — ${selected.name}` : "Enquiry details"} onClose={() => setSelected(null)} widthClass="max-w-2xl">
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 p-4">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Subject</p><p className="mt-1 text-sm font-medium text-slate-800">{selected.subject ?? "—"}</p></div>
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Date</p><p className="mt-1 text-sm text-slate-800">{selected.createdAt ? new Date(selected.createdAt).toISOString().slice(0, 10) : "—"}</p></div>
            </div>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Message</p><p className="mt-2 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700">{selected.message}</p></div>
            <div className="rounded-lg border border-slate-200 p-4">
              <label htmlFor="enquiry-status" className="mb-2 block text-sm font-semibold text-slate-700">Update Status</label>
              <StatusSelect
                id="enquiry-status"
                value={selectedStatus}
                disabled={savingStatus}
                onChange={(event) => setSelectedStatus(event.target.value as Enquiry["status"])}
                options={enquiryStatuses.map((item) => ({ value: item }))}
                className="w-full"
              />
              <div className="mt-3 flex justify-end">
                <button type="button" disabled={savingStatus || selectedStatus === selected.status} onClick={() => void updateStatus()} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  {savingStatus ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Internal Notes</p>
              <p className="mt-1 text-xs text-slate-500">{selected.notes ? "Existing private note." : "No internal notes yet."}</p>
              <TextArea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add a private note for the team..." className="mt-3 min-h-24" />
              <div className="mt-3 flex justify-end"><button type="button" onClick={saveNotes} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white">Save Note</button></div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <button type="button" onClick={() => setConfirm(selected)} className="text-sm font-semibold text-red-600">Delete / Archive</button>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>
            </div>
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
              <StatusSelect
                id="enquiry-status-create"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as Enquiry["status"] })}
                options={enquiryStatuses.map((item) => ({ value: item }))}
                className="w-full"
              />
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
