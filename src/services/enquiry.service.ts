import { api } from "@/lib/api";
import { isApiConfigured, readDemoRecords, writeDemoRecords } from "@/lib/demo-store";
import type { Enquiry } from "@/types/enquiry.types";
import type { ListParams, PaginatedResponse } from "@/services/blog.service";

export interface EnquiryParams extends ListParams { status?: string; dateFrom?: string; dateTo?: string }

const demoKey = "enquiries";
const notifyEnquiriesChanged = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("enquiries-changed"));
};

export const enquiryService = {
  list: (params: EnquiryParams = {}) => isApiConfigured() ? api.get<PaginatedResponse<Enquiry> | Enquiry[]>("/enquiries", { params }) : Promise.resolve(readDemoRecords<Enquiry>(demoKey)),
  get: (id: string) => isApiConfigured() ? api.get<Enquiry>(`/enquiries/${id}`) : Promise.resolve(readDemoRecords<Enquiry>(demoKey).find((item) => item.id === id)),
  create: (body: Pick<Enquiry, "name" | "email" | "phone" | "subject" | "message" | "status">) => {
    if (!isApiConfigured()) {
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...body } as Enquiry;
      writeDemoRecords(demoKey, [record, ...readDemoRecords<Enquiry>(demoKey)]);
      notifyEnquiriesChanged();
      return Promise.resolve(record);
    }
    return api.post<Enquiry>("/enquiries", body).then((record) => {
      notifyEnquiriesChanged();
      return record;
    });
  },
  updateStatus: (id: string, status: Enquiry["status"]) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Enquiry>(demoKey);
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Enquiry not found"));
      const updated = { ...record, status };
      writeDemoRecords(demoKey, records.map((item) => item.id === id ? updated : item));
      notifyEnquiriesChanged();
      return Promise.resolve(updated);
    }
    return api.patch<Enquiry>(`/enquiries/${id}/status`, { status }).then((record) => {
      notifyEnquiriesChanged();
      return record;
    });
  },
  updateNotes: (id: string, notes: string) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Enquiry>(demoKey);
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Enquiry not found"));
      const updated = { ...record, notes };
      writeDemoRecords(demoKey, records.map((item) => item.id === id ? updated : item));
      return Promise.resolve(updated);
    }
    return api.patch<Enquiry>(`/enquiries/${id}/notes`, { notes });
  },
  remove: (id: string) => isApiConfigured()
    ? api.delete<void>(`/enquiries/${id}`).then(() => notifyEnquiriesChanged())
    : (writeDemoRecords(demoKey, readDemoRecords<Enquiry>(demoKey).filter((item) => item.id !== id)), notifyEnquiriesChanged(), Promise.resolve()),
};
