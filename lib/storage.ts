// lib/storage.ts
import { Contact, Deal } from "../types";

const CONTACTS_KEY = "crm_contacts_v1";
const DEALS_KEY = "crm_deals_v1";

/**
 * Generate many sample contacts and deals programmatically to keep file short.
 * Deterministic based on index (so same results each run).
 */

const COMPANIES = [
  "Acme Solutions",
  "GreenFields",
  "BlueTech",
  "Nimbus Labs",
  "Orbit Enterprises",
  "Sunrise Industries",
  "Vertex Systems",
  "Oceanic Media",
  "Peak Analytics",
  "Aurora Foods",
];

const ROLES = [
  "CEO",
  "CTO",
  "Head of Sales",
  "Product Manager",
  "Marketing Lead",
  "Operations Manager",
  "Finance Head",
  "Support Lead",
  "Designer",
  "Developer",
];

const STAGES: Deal["stage"][] = ["Prospect", "Negotiation", "Won", "Lost"];

function makeContacts(count = 50): Contact[] {
  const contacts: Contact[] = [];
  for (let i = 1; i <= count; i++) {
    const company = COMPANIES[i % COMPANIES.length];
    const role = ROLES[i % ROLES.length];
    contacts.push({
      id: `c_${i}`,
      name: `Contact ${i} ${company.split(" ")[0]}`,
      email: `contact${i}@${company.replace(/\s+/g, "").toLowerCase()}.com`,
      phone: `+91-${9000000000 + i}`,
      company,
      role,
      notes: `Auto-seeded contact #${i} from ${company}.`,
      createdAt: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString(), // i days ago
    });
  }
  return contacts;
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeDeals(contacts: Contact[], count = 150): Deal[] {
  const deals: Deal[] = [];
  for (let i = 1; i <= count; i++) {
    const contact = contacts[(i * 7) % contacts.length]; // deterministic pick
    const stage = STAGES[i % STAGES.length];
    // spread createdAt across last 180 days
    const daysAgo = randomInt(0, 180);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
    const value = Math.round((randomInt(5, 120) * 1000) + (i % 7) * 250); // variety in value
    deals.push({
      id: `d_${i}`,
      title: `${contact.company} - Project ${i}`,
      value,
      stage,
      contactId: contact.id,
      createdAt,
    });
  }
  return deals;
}

// save / load helpers
export const saveContacts = (contacts: Contact[]) => {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error("saveContacts error", e);
  }
};

export const loadContacts = (): Contact[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONTACTS_KEY);
    if (!raw) {
      // seed
      const seed = makeContacts(50);
      saveContacts(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Contact[];
    if (!Array.isArray(parsed)) {
      const seed = makeContacts(50);
      saveContacts(seed);
      return seed;
    }
    return parsed;
  } catch (e) {
    console.error("loadContacts error", e);
    const seed = makeContacts(50);
    saveContacts(seed);
    return seed;
  }
};

export const saveDeals = (deals: Deal[]) => {
  try {
    localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
  } catch (e) {
    console.error("saveDeals error", e);
  }
};

export const loadDeals = (): Deal[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DEALS_KEY);
    if (!raw) {
      const contacts = loadContacts();
      const seed = makeDeals(contacts, 150);
      saveDeals(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Deal[];
    if (!Array.isArray(parsed)) {
      const contacts = loadContacts();
      const seed = makeDeals(contacts, 150);
      saveDeals(seed);
      return seed;
    }
    return parsed;
  } catch (e) {
    console.error("loadDeals error", e);
    const contacts = loadContacts();
    const seed = makeDeals(contacts, 150);
    saveDeals(seed);
    return seed;
  }
};
