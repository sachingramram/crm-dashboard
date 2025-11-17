"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";

export type Contact = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  role?: string;
  notes?: string;
  createdAt: string;
};

// Hardcoded dataset (same as before)
const HARDCODED_CONTACTS: Contact[] = [
  { id: "c_001", name: "Amit Kumar", email: "amit.kumar@acme.com", phone: "+91-9000000001", company: "Acme Solutions", role: "CTO", notes: "Prefers WhatsApp", createdAt: "2025-09-01" },
  { id: "c_002", name: "Priya Sharma", email: "priya.sharma@greenfields.com", phone: "+91-9000000002", company: "GreenFields", role: "Head of Sales", notes: "Follow-up monthly", createdAt: "2025-09-03" },
  { id: "c_003", name: "Rohit Verma", email: "rohit.verma@bluetech.com", phone: "+91-9000000003", company: "BlueTech", role: "Product Manager", notes: "Interested in redesign", createdAt: "2025-09-05" },
  { id: "c_004", name: "Sana Khan", email: "sana.khan@nimbuslabs.com", phone: "+91-9000000004", company: "Nimbus Labs", role: "Designer", notes: "Sent portfolio", createdAt: "2025-09-07" },
  { id: "c_005", name: "Vikram Joshi", email: "vikram.joshi@orbit.com", phone: "+91-9000000005", company: "Orbit Enterprises", role: "CEO", notes: "Large potential", createdAt: "2025-09-09" },
  { id: "c_006", name: "Neha Patel", email: "neha.patel@sunrise.com", phone: "+91-9000000006", company: "Sunrise Industries", role: "Marketing Lead", notes: "Interested in campaign", createdAt: "2025-09-10" },
  { id: "c_007", name: "Arjun Mehta", email: "arjun.mehta@vertex.com", phone: "+91-9000000007", company: "Vertex Systems", role: "Developer", notes: "Technical contact", createdAt: "2025-09-12" },
  { id: "c_008", name: "Kavita Rao", email: "kavita.rao@oceanic.com", phone: "+91-9000000008", company: "Oceanic Media", role: "Operations", notes: "Coordinates events", createdAt: "2025-09-13" },
  { id: "c_009", name: "Manish Gupta", email: "manish.gupta@peakanalytics.com", phone: "+91-9000000009", company: "Peak Analytics", role: "Data Scientist", notes: "Wants analytics demo", createdAt: "2025-09-14" },
  { id: "c_010", name: "Rhea Iyer", email: "rhea.iyer@aurorafoods.com", phone: "+91-9000000010", company: "Aurora Foods", role: "Purchase Head", notes: "Discuss logistics", createdAt: "2025-09-15" },

  { id: "c_011", name: "Siddharth Rao", email: "sid.rao@acme.com", phone: "+91-9000000011", company: "Acme Solutions", role: "Finance Head", notes: "Budget approval pending", createdAt: "2025-09-16" },
  { id: "c_012", name: "Meera Nair", email: "meera.nair@greenfields.com", phone: "+91-9000000012", company: "GreenFields", role: "Support Lead", notes: "Ticketing integration", createdAt: "2025-09-17" },
  { id: "c_013", name: "Karan Malhotra", email: "karan.m@bluetech.com", phone: "+91-9000000013", company: "BlueTech", role: "Product Owner", notes: "Demo next week", createdAt: "2025-09-18" },
  { id: "c_014", name: "Lina D'Souza", email: "lina.ds@nimbuslabs.com", phone: "+91-9000000014", company: "Nimbus Labs", role: "HR", notes: "Hiring for design", createdAt: "2025-09-20" },
  { id: "c_015", name: "Sumit Agarwal", email: "sumit.agarwal@orbit.com", phone: "+91-9000000015", company: "Orbit Enterprises", role: "Account Manager", notes: "Quarterly review", createdAt: "2025-09-21" },
  { id: "c_016", name: "Anita Desai", email: "anita.desai@sunrise.com", phone: "+91-9000000016", company: "Sunrise Industries", role: "Procurement", notes: "RFP requested", createdAt: "2025-09-22" },
  { id: "c_017", name: "Dev Patel", email: "dev.patel@vertex.com", phone: "+91-9000000017", company: "Vertex Systems", role: "DevOps", notes: "Cloud questions", createdAt: "2025-09-23" },
  { id: "c_018", name: "Pooja Singh", email: "pooja.singh@oceanic.com", phone: "+91-9000000018", company: "Oceanic Media", role: "Content Head", notes: "Content calendar", createdAt: "2025-09-24" },
  { id: "c_019", name: "Tarun Sharma", email: "tarun.sharma@peakanalytics.com", phone: "+91-9000000019", company: "Peak Analytics", role: "Analyst", notes: "Requested sample data", createdAt: "2025-09-25" },
  { id: "c_020", name: "Sakshi Verma", email: "sakshi.verma@aurorafoods.com", phone: "+91-9000000020", company: "Aurora Foods", role: "Logistics", notes: "Cold store inquiry", createdAt: "2025-09-26" },

  { id: "c_021", name: "Nitin Kapoor", email: "nitin.kapoor@acme.com", phone: "+91-9000000021", company: "Acme Solutions", role: "Sales Executive", notes: "Lead generator", createdAt: "2025-09-27" },
  { id: "c_022", name: "Ritu Agarwal", email: "ritu.agarwal@greenfields.com", phone: "+91-9000000022", company: "GreenFields", role: "QA Lead", notes: "Testing schedule", createdAt: "2025-09-28" },
  { id: "c_023", name: "Yash Chopra", email: "yash.chopra@bluetech.com", phone: "+91-9000000023", company: "BlueTech", role: "Lead Developer", notes: "Integration call", createdAt: "2025-09-29" },
  { id: "c_024", name: "Monica Fernandes", email: "monica.f@nimbuslabs.com", phone: "+91-9000000024", company: "Nimbus Labs", role: "Operations", notes: "Event coordination", createdAt: "2025-09-30" },
  { id: "c_025", name: "Kunal Bhatt", email: "kunal.bhatt@orbit.com", phone: "+91-9000000025", company: "Orbit Enterprises", role: "CTO", notes: "Technical review", createdAt: "2025-10-01" },
  { id: "c_026", name: "Isha Mehra", email: "isha.mehra@sunrise.com", phone: "+91-9000000026", company: "Sunrise Industries", role: "Designer", notes: "Branding help", createdAt: "2025-10-02" },
  { id: "c_027", name: "Rajan Pillai", email: "rajan.pillai@vertex.com", phone: "+91-9000000027", company: "Vertex Systems", role: "Support", notes: "SLA questions", createdAt: "2025-10-03" },
  { id: "c_028", name: "Alia Rana", email: "alia.rana@oceanic.com", phone: "+91-9000000028", company: "Oceanic Media", role: "PR Manager", notes: "Press release", createdAt: "2025-10-04" },
  { id: "c_029", name: "Vivek Nair", email: "vivek.nair@peakanalytics.com", phone: "+91-9000000029", company: "Peak Analytics", role: "CEO", notes: "Executive contact", createdAt: "2025-10-05" },
  { id: "c_030", name: "Tanya Roy", email: "tanya.roy@aurorafoods.com", phone: "+91-9000000030", company: "Aurora Foods", role: "Sales", notes: "Samples shipped", createdAt: "2025-10-06" },
];

export default function ContactsPageManual() {
  // mounted flag to avoid SSR/client mismatch (important for dates & locale)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // page state
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const [sortAsc, setSortAsc] = useState(true);

  // initialize from hardcoded array (no localStorage)
  const [contacts] = useState<Contact[]>(() => HARDCODED_CONTACTS);

  // filtered + sorted
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let arr = contacts.filter((c) => {
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.company || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q)
      );
    });

    arr = arr.sort((a, b) => {
      const na = a.name.toLowerCase();
      const nb = b.name.toLowerCase();
      if (na < nb) return sortAsc ? -1 : 1;
      if (na > nb) return sortAsc ? 1 : -1;
      return 0;
    });

    return arr;
  }, [contacts, query, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  function gotoPage(p: number) {
    setPage(Math.min(Math.max(1, p), totalPages));
  }

  // date rendering helper: show ISO on initial render (server) then localized after mount
  const renderDate = (iso: string) => {
    if (!mounted) return iso; // deterministic, server-friendly
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Contacts (Manual Seed)</h2>
          <p className="text-sm text-gray-500">This page uses a hardcoded dataset inside the file.</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search name, email, company or phone..."
            className="border rounded-md px-3 py-2 text-sm w-64"
          />
          <button
            onClick={() => setSortAsc((s) => !s)}
            className="px-3 py-2 border rounded-md text-sm"
            title="Toggle sort by name"
          >
            Sort: {sortAsc ? "A → Z" : "Z → A"}
          </button>
          <Link href="/" className="px-3 py-2 border rounded-md text-sm">Back</Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-auto">
        <table className="min-w-full divide-y">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm">Name</th>
              <th className="px-4 py-3 text-left text-sm">Company</th>
              <th className="px-4 py-3 text-left text-sm">Role</th>
              <th className="px-4 py-3 text-left text-sm">Phone</th>
              <th className="px-4 py-3 text-left text-sm">Email</th>
              <th className="px-4 py-3 text-left text-sm">Notes</th>
              <th className="px-4 py-3 text-left text-sm">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {pageItems.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3">{c.company}</td>
                <td className="px-4 py-3">{c.role}</td>
                <td className="px-4 py-3">{c.phone}</td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.notes}</td>
                <td className="px-4 py-3">{renderDate(c.createdAt)}</td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-gray-500">No contacts found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">Showing { (page - 1) * perPage + (pageItems.length ? 1 : 0) } - { (page - 1) * perPage + pageItems.length } of {filtered.length} contacts</div>
        <div className="inline-flex items-center gap-2">
          <button onClick={() => gotoPage(1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === 1}>« First</button>
          <button onClick={() => gotoPage(page - 1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === 1}>‹ Prev</button>
          <div className="px-3 py-1 border rounded-md text-sm">Page {page} / {totalPages}</div>
          <button onClick={() => gotoPage(page + 1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === totalPages}>Next ›</button>
          <button onClick={() => gotoPage(totalPages)} className="px-3 py-1 border rounded-md text-sm" disabled={page === totalPages}>Last »</button>
        </div>
      </div>
    </div>
  );
}
