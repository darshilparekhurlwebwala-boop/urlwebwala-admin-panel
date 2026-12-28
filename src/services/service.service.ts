import { api } from "@/lib/api";
import { isApiConfigured, readDemoRecords, writeDemoRecords } from "@/lib/demo-store";
import type { Service } from "@/types/service.types";
import type { ListParams, PaginatedResponse } from "@/services/blog.service";

export const serviceService = {
  list: (params: ListParams = {}) => isApiConfigured() ? api.get<PaginatedResponse<Service> | Service[]>("/services", { params }) : Promise.resolve(readDemoRecords<Service>("services")),
  get: (id: string) => isApiConfigured() ? api.get<Service>(`/services/${id}`) : Promise.resolve(readDemoRecords<Service>("services").find((item) => item.id === id)),
  create: (body: Partial<Service>) => {
    if (!isApiConfigured()) {
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), active: true, ...body } as Service;
      writeDemoRecords("services", [record, ...readDemoRecords<Service>("services")]);
      return Promise.resolve(record);
    }
    return api.post<Service>("/services", body);
  },
  update: (id: string, body: Partial<Service>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Service>("services");
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Service not found"));
      const updated = { ...record, ...body, updatedAt: new Date().toISOString() };
      writeDemoRecords("services", records.map((item) => item.id === id ? updated : item));
      return Promise.resolve(updated);
    }
    return api.patch<Service>(`/services/${id}`, body);
  },
  remove: (id: string) => isApiConfigured() ? api.delete<void>(`/services/${id}`) : (writeDemoRecords("services", readDemoRecords<Service>("services").filter((item) => item.id !== id)), Promise.resolve()),
};
