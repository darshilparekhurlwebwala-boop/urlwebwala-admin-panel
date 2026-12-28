import { api } from "@/lib/api";
import { isApiConfigured, readDemoRecords, writeDemoRecords } from "@/lib/demo-store";
import type { Project } from "@/types/project.types";
import type { ListParams, PaginatedResponse } from "@/services/blog.service";

const demoKey = "projects";

export const projectService = {
  list: (params: ListParams = {}) => isApiConfigured() ? api.get<PaginatedResponse<Project> | Project[]>("/projects", { params }) : Promise.resolve(readDemoRecords<Project>(demoKey)),
  get: (id: string) => isApiConfigured() ? api.get<Project>(`/projects/${id}`) : Promise.resolve(readDemoRecords<Project>(demoKey).find((item) => item.id === id)),
  create: (body: Partial<Project>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Project>(demoKey);
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: "Draft", ...body } as Project;
      writeDemoRecords(demoKey, [record, ...records]);
      return Promise.resolve(record);
    }
    return api.post<Project>("/projects", body);
  },
  update: (id: string, body: Partial<Project>) => {
    if (!isApiConfigured()) {
      const records = readDemoRecords<Project>(demoKey);
      const record = records.find((item) => item.id === id);
      if (!record) return Promise.reject(new Error("Project not found"));
      const updated = { ...record, ...body, updatedAt: new Date().toISOString() };
      writeDemoRecords(demoKey, records.map((item) => item.id === id ? updated : item));
      return Promise.resolve(updated);
    }
    return api.patch<Project>(`/projects/${id}`, body);
  },
  remove: (id: string) => isApiConfigured() ? api.delete<void>(`/projects/${id}`) : (writeDemoRecords(demoKey, readDemoRecords<Project>(demoKey).filter((item) => item.id !== id)), Promise.resolve()),
};
