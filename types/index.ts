export type Contact = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  notes?: string;
  createdAt: string; // ISO
};

export type Deal = {
  id: string;
  title: string;
  value: number;
  stage: "Prospect" | "Negotiation" | "Won" | "Lost";
  contactId?: string;
  createdAt: string;
};
