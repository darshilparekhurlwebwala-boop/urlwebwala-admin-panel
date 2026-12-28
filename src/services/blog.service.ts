import { api } from "@/lib/api";
import { isApiConfigured, readDemoRecords, writeDemoRecords } from "@/lib/demo-store";
import type { Blog } from "@/types/blog.types";

export interface PaginatedResponse<T> { items: T[]; total: number; page: number; totalPages: number }
export interface ListParams { page?: number; pageSize?: number; search?: string; status?: string; sortBy?: string; sortDirection?: "asc" | "desc" }

const demoKey = "blogs";

export const blogService = {
  list: (params: ListParams = {}) => {
    if (!isApiConfigured()) return Promise.resolve(readDemoRecords<Blog>(demoKey));
    return api.get<PaginatedResponse<Blog> | Blog[]>("/blogs", { params });
  },
  get: (id: string) => {
    if (!isApiConfigured()) return Promise.resolve(readDemoRecords<Blog>(demoKey).find((item) => item.id === id));
    return api.get<Blog>(`/blogs/${id}`);
  },
  create: (body: Partial<Blog>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Blog>(demoKey);
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), ...body } as Blog;
      writeDemoRecords(demoKey, [record, ...records]);
      return Promise.resolve(record);
    }
    return api.post<Blog>("/blogs", body);
  },
  update: (id: string, body: Partial<Blog>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Blog>(demoKey);
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Blog not found"));
      const updated = { ...record, ...body, updatedAt: new Date().toISOString() };
      writeDemoRecords(demoKey, records.map((item) => item.id === id ? updated : item));
      return Promise.resolve(updated);
    }
    return api.patch<Blog>(`/blogs/${id}`, body);
  },
  remove: (id: string) => {
    if (!isApiConfigured()) {
      writeDemoRecords(demoKey, readDemoRecords<Blog>(demoKey).filter((item) => item.id !== id));
      return Promise.resolve();
    }
    return api.delete<void>(`/blogs/${id}`);
  },
};
