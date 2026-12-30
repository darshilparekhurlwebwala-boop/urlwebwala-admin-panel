export interface Project {
  id: string;
  name: string;
  title?: string;
  slug?: string;
  description: string;
  clientId?: string;
  category?: string;
  coverImage?: string;
  gallery?: string[];
  technologies?: string[];
  projectUrl?: string;
  featured?: boolean;
  status?: "completed" | "in-progress" | "Draft" | "Planning" | "Deployed";
  createdAt: string;
  updatedAt: string;
}
