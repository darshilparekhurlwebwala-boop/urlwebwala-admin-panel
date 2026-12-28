import { api } from "@/lib/api";
import { isApiConfigured, readDemoRecords, writeDemoRecords } from "@/lib/demo-store";
import type { Client } from "@/types/client.types";
import type { ListParams, PaginatedResponse } from "@/services/blog.service";

export const clientService = {
  list: (params: ListParams = {}) => isApiConfigured() ? api.get<PaginatedResponse<Client> | Client[]>("/clients", { params }) : Promise.resolve(readDemoRecords<Client>("clients")),
  get: (id: string) => isApiConfigured() ? api.get<Client>(`/clients/${id}`) : Promise.resolve(readDemoRecords<Client>("clients").find((item) => item.id === id)),
  create: (body: Partial<Client>) => {
    if (!isApiConfigured()) {
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: "active", ...body } as Client;
      writeDemoRecords("clients", [record, ...readDemoRecords<Client>("clients")]);
      return Promise.resolve(record);
    }
    return api.post<Client>("/clients", body);
  },
  update: (id: string, body: Partial<Client>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Client>("clients");
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Client not found"));
      const updated = { ...record, ...body, updatedAt: new Date().toISOString() };
      writeDemoRecords("clients", records.map((item) => item.id === id ? updated : item));
      return Promise.resolve(updated);
    }
    return api.patch<Client>(`/clients/${id}`, body);
  },
  remove: (id: string) => isApiConfigured() ? api.delete<void>(`/clients/${id}`) : (writeDemoRecords("clients", readDemoRecords<Client>("clients").filter((item) => item.id !== id)), Promise.resolve()),
};
