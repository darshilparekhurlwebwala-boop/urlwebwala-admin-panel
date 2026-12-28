export interface Client {
  id: string;
  name: string;
  logoUrl?: string;
  altText?: string;
  link?: string;
  status?: "active" | "inactive";
  industry: string;
  logo?: string;
  website?: string;
  displayOrder?: number;
  active?: boolean;
  createdAt: string;
  updatedAt: string;
}
