export interface Service {
  id: string;
  name: string;
  title?: string;
  slug?: string;
  description: string;
  fullDescription?: string;
  image?: string;
  features?: string[];
  displayOrder?: number;
  active?: boolean;
  createdAt: string;
  updatedAt: string;
}
