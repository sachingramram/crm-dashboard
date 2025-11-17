"use client";

import React from "react";
import { Contact } from "../types";

type Props = {
  contacts: Contact[];
  onEdit: (c: Contact) => void;
  onDelete: (id: string) => void;
  mounted: boolean;
};

export default function ContactsTable({ contacts, onEdit, onDelete, mounted }: Props) {
  const renderDate = (iso: string) => {
    if (!mounted) return iso;
    try {
      return new Date(iso).toLocaleDateString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-sm">
      <table className="min-w-full divide-y">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm">Name</th>
            <th className="px-4 py-3 text-left text-sm">Company</th>
            <th className="px-4 py-3 text-left text-sm">Role</th>
            <th className="px-4 py-3 text-left text-sm">Phone</th>
            <th className="px-4 py-3 text-left text-sm">Email</th>
            <th className="px-4 py-3 text-left text-sm">Created</th>
            <th className="px-4 py-3 text-right text-sm">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y">
          {contacts.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-sm text-gray-500">
                No contacts yet.
              </td>
            </tr>
          )}

          {contacts.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-3">{c.name}</td>
              <td className="px-4 py-3">{c.company ?? "-"}</td>
              <td className="px-4 py-3">{c.role ?? "-"}</td>
              <td className="px-4 py-3">{c.phone ?? "-"}</td>
              <td className="px-4 py-3">{c.email ?? "-"}</td>
              <td className="px-4 py-3">{renderDate(c.createdAt)}</td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-2">
                  <button
                    onClick={() => onEdit(c)}
                    className="text-sm px-3 py-1 border rounded-md"
                    aria-label={`Edit ${c.name}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(c.id)}
                    className="text-sm px-3 py-1 border rounded-md text-red-600"
                    aria-label={`Delete ${c.name}`}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
