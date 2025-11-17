"use client";

import React, { useEffect, useMemo, useState, startTransition } from "react";
import Modal from "../../components/Modal";
import ContactForm from "../../components/ContactForm";
import ContactsTable from "../../components/ContactsTable";
import { Contact } from "../../types";
import { loadContacts, saveContacts } from "../../lib/storage";

/**
 * Contacts Page — no "any" anywhere
 * - lazy initializes contacts from loadContacts()
 * - persist using saveContacts
 * - export/import CSV without using `any`
 * - uses startTransition for deferred state updates
 */

export default function ContactsPage() {
  // mounted flag for date formatting (avoid SSR/client mismatch)
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    startTransition(() => setMounted(true));
  }, []);

  // contacts lazy init
  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      return loadContacts();
    } catch {
      return [];
    }
  });

  // modal + editing state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);

  // UI state
  const [query, setQuery] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const perPage = 10;

  // Persist helper
  const persistContacts = (next: Contact[]) => {
    try {
      saveContacts(next);
    } catch (e) {
      // keep console.error typed
      // eslint-disable-next-line no-console
      console.error("saveContacts error", e);
    }
  };

  // CRUD handlers
  function handleSave(c: Contact) {
    setContacts((prev) => {
      const exists = prev.find((p) => p.id === c.id);
      const next = exists ? prev.map((p) => (p.id === c.id ? c : p)) : [c, ...prev];
      persistContacts(next);
      return next;
    });
    setOpen(false);
    setEditing(null);
    startTransition(() => setPage(1));
  }

  function handleEdit(c: Contact) {
    setEditing(c);
    setOpen(true);
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this contact?")) return;
    setContacts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      persistContacts(next);
      return next;
    });
  }

  // Filter + sort (pure)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = contacts.filter((c) => {
      if (!q) return true;
      const name = c.name?.toLowerCase() ?? "";
      const email = c.email?.toLowerCase() ?? "";
      const company = c.company?.toLowerCase() ?? "";
      const phone = c.phone?.toLowerCase() ?? "";
      return name.includes(q) || email.includes(q) || company.includes(q) || phone.includes(q);
    });

    const sorted = list.sort((a, b) => {
      const na = (a.name ?? "").toLowerCase();
      const nb = (b.name ?? "").toLowerCase();
      if (na < nb) return sortAsc ? -1 : 1;
      if (na > nb) return sortAsc ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [contacts, query, sortAsc]);

  // Pagination clamp via startTransition
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  useEffect(() => {
    if (page > totalPages) {
      startTransition(() => setPage(totalPages));
    }
  }, [totalPages, page]);

  const pageItems = useMemo(() => {
    const p = Math.min(Math.max(1, page), totalPages);
    const start = (p - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page, perPage, totalPages]);

  function gotoPage(p: number) {
    const next = Math.min(Math.max(1, p), totalPages);
    startTransition(() => setPage(next));
  }

  // CSV Export (typed)
  const headers: (keyof Contact)[] = ["id", "name", "email", "phone", "company", "role", "notes", "createdAt"];

  function exportCSV() {
    const rows = contacts.map((c) =>
      headers
        .map((h) => {
          const value = c[h] ?? "";
          // escape quotes
          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contacts_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // CSV Import from pasted text (typed, no any)
  // Accepts either header row or bare rows in order: name,email,phone,company,role,notes
  function importCSVPaste() {
    const raw = window.prompt(
      "Paste CSV rows (header optional). Example header: id,name,email,phone,company,role,notes,createdAt\nOr paste rows without header in order: name,email,phone,company,role,notes"
    );
    if (!raw) return;
    try {
      const lines = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      if (lines.length === 0) return;

      let startIndex = 0;
      let fileHeaders: string[] = [];
      const firstCols = lines[0].split(",").map((s) => s.trim().toLowerCase());
      const hasHeader =
        firstCols.includes("name") || firstCols.includes("email") || firstCols.includes("phone") || firstCols.includes("company");
      if (hasHeader) {
        fileHeaders = firstCols;
        startIndex = 1;
      } else {
        fileHeaders = ["name", "email", "phone", "company", "role", "notes"];
        startIndex = 0;
      }

      const parsed: Contact[] = [];
      for (let i = startIndex; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        const rowObj: Record<string, string> = {};
        for (let j = 0; j < fileHeaders.length; j++) {
          rowObj[fileHeaders[j]] = cols[j] ?? "";
        }

        const newContact: Contact = {
          id: `c_${Date.now()}_${i}`,
          name: rowObj["name"] ?? `Imported ${i}`,
          email: rowObj["email"] ?? "",
          phone: rowObj["phone"] ?? "",
          company: rowObj["company"] ?? "",
          role: rowObj["role"] ?? "",
          notes: rowObj["notes"] ?? "",
          createdAt: new Date().toISOString(),
        };

        parsed.push(newContact);
      }

      if (parsed.length > 0) {
        setContacts((prev) => {
          const next = [...parsed, ...prev];
          persistContacts(next);
          return next;
        });
        startTransition(() => setPage(1));
        window.alert(`Imported ${parsed.length} contacts`);
      } else {
        window.alert("No rows parsed.");
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Import failed", err);
      window.alert("Import failed — check console.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Contacts</h2>
          <p className="text-sm text-gray-500">Manage your contacts — search, add, edit, delete, export.</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            className="border rounded-md px-3 py-2 text-sm w-64"
            placeholder="Search name, email, company or phone..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              startTransition(() => setPage(1));
            }}
          />

          <button
            onClick={() => {
              setSortAsc((s) => !s);
              startTransition(() => setPage(1));
            }}
            className="px-3 py-2 border rounded-md text-sm"
            title="Toggle sort by name"
          >
            Sort: {sortAsc ? "A → Z" : "Z → A"}
          </button>

          <button
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
            className="px-4 py-2 bg-accent text-white rounded-md"
          >
            Add Contact
          </button>

          <button onClick={exportCSV} className="px-3 py-2 border rounded-md text-sm">
            Export CSV
          </button>

          <button onClick={importCSVPaste} className="px-3 py-2 border rounded-md text-sm">
            Import CSV (paste)
          </button>
        </div>
      </div>

      <ContactsTable contacts={pageItems} onEdit={handleEdit} onDelete={handleDelete} mounted={mounted} />

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing {(page - 1) * perPage + (pageItems.length ? 1 : 0)} - {(page - 1) * perPage + pageItems.length} of{" "}
          {filtered.length} contacts
        </div>

        <div className="inline-flex items-center gap-2">
          <button onClick={() => gotoPage(1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === 1}>
            « First
          </button>
          <button onClick={() => gotoPage(page - 1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === 1}>
            ‹ Prev
          </button>
          <div className="px-3 py-1 border rounded-md text-sm">
            Page {page} / {totalPages}
          </div>
          <button onClick={() => gotoPage(page + 1)} className="px-3 py-1 border rounded-md text-sm" disabled={page === totalPages}>
            Next ›
          </button>
          <button onClick={() => gotoPage(totalPages)} className="px-3 py-1 border rounded-md text-sm" disabled={page === totalPages}>
            Last »
          </button>
        </div>
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={editing ? "Edit Contact" : "New Contact"}>
        <ContactForm
          initial={editing ?? undefined}
          onCancel={() => { setOpen(false); setEditing(null); }}
          onSave={handleSave}
        />
      </Modal>
    </div>
  );
}
