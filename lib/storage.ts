// lib/storage.ts
// Simple client-side storage helpers for demo data (localStorage).
// Exports: loadContacts, saveContacts, loadDeals, saveDeals

import { Contact, Deal } from "../types"; // adjust path if your types file is elsewhere

const CONTACTS_KEY = "crm_contacts";
const DEALS_KEY = "crm_deals";

/** ---------- Sample data ---------- */
const SAMPLE_CONTACTS: Contact[] = [
  {
    id: "c_1",
    name: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    phone: "+91 9876543210",
    company: "TechNova Pvt Ltd",
    role: "Project Manager",
    notes: "Interested in CRM demo.",
    createdAt: "2025-01-05T10:20:30.000Z",
  },
  {
    id: "c_2",
    name: "Priya Mehta",
    email: "priya.mehta@example.com",
    phone: "+91 9988776655",
    company: "BrightEdge Solutions",
    role: "HR Manager",
    notes: "Looking for HR automation.",
    createdAt: "2025-02-12T09:15:00.000Z",
  },
  {
    id: "c_3",
    name: "Amit Verma",
    email: "amit.verma@startech.in",
    phone: "+91 9090909090",
    company: "StarTech India",
    role: "CTO",
    notes: "Discuss API integration.",
    createdAt: "2025-03-21T13:11:00.000Z",
  },
  {
    id: "c_4",
    name: "Sneha Kapoor",
    email: "sneha.kapoor@freshworks.com",
    phone: "+91 9123456780",
    company: "FreshWorks",
    role: "Product Designer",
    notes: "Requested UI/UX proposal.",
    createdAt: "2025-04-03T07:30:00.000Z",
  },
  {
    id: "c_5",
    name: "Deepak Singh",
    email: "deepak.singh@infotech.com",
    phone: "+91 8004455668",
    company: "InfoTech Global",
    role: "Marketing Lead",
    notes: "Wants email automation setup.",
    createdAt: "2025-05-09T08:44:00.000Z",
  },
];

const SAMPLE_DEALS: Deal[] = [
  {
    id: "d_1",
    title: "TechNova — CRM Implementation",
    value: 125000,
    stage: "Negotiation",
    contactId: "c_1",
    createdAt: "2025-06-10T11:00:00.000Z",
  },
  {
    id: "d_2",
    title: "BrightEdge — HR Automation",
    value: 45000,
    stage: "Prospect",
    contactId: "c_2",
    createdAt: "2025-06-20T12:15:00.000Z",
  },
  {
    id: "d_3",
    title: "StarTech — API Integration",
    value: 200000,
    stage: "Won",
    contactId: "c_3",
    createdAt: "2025-05-01T09:30:00.000Z",
  },
  {
    id: "d_4",
    title: "FreshWorks — UX Retainer",
    value: 30000,
    stage: "Lost",
    contactId: "c_4",
    createdAt: "2025-03-15T08:00:00.000Z",
  },
  {
    id: "d_5",
    title: "InfoTech — Marketing Automation",
    value: 60000,
    stage: "Negotiation",
    contactId: "c_5",
    createdAt: "2025-06-01T10:00:00.000Z",
  },
];

/** ---------- Helpers ---------- */
function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

/** Contacts */
export function loadContacts(): Contact[] {
  if (!isBrowser()) return [];

  const raw = localStorage.getItem(CONTACTS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Contact[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // seed sample and persist
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(SAMPLE_CONTACTS));
  return SAMPLE_CONTACTS.slice();
}

export function saveContacts(list: Contact[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(list));
  } catch {
    // noop
  }
}

/** Deals */
export function loadDeals(): Deal[] {
  if (!isBrowser()) return [];

  const raw = localStorage.getItem(DEALS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Deal[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  // seed sample and persist
  localStorage.setItem(DEALS_KEY, JSON.stringify(SAMPLE_DEALS));
  return SAMPLE_DEALS.slice();
}

export function saveDeals(list: Deal[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(DEALS_KEY, JSON.stringify(list));
  } catch {
    // noop
  }
}

/** Optional: small helper to reset demo data (unused by app but helpful in dev) */
export function resetDemoData(): void {
  if (!isBrowser()) return;
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(SAMPLE_CONTACTS));
  localStorage.setItem(DEALS_KEY, JSON.stringify(SAMPLE_DEALS));
}
