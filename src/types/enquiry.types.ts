export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  status: "New" | "Contacted" | "In Progress" | "Closed";
  notes?: string;
  createdAt: string;
}
