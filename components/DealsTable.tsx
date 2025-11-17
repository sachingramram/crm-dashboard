"use client";

import React from "react";
import { Deal } from "../types";

type Props = {
  deals: Deal[];
  onEdit: (d: Deal) => void;
  onDelete: (id: string) => void;
};

export default function DealsTable({ deals, onEdit, onDelete }: Props) {
  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-sm">
      <table className="min-w-full divide-y">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm">Title</th>
            <th className="px-4 py-3 text-left text-sm">Value</th>
            <th className="px-4 py-3 text-left text-sm">Stage</th>
            <th className="px-4 py-3 text-left text-sm">Contact</th>
            <th className="px-4 py-3 text-left text-sm">Created</th>
            <th className="px-4 py-3 text-right text-sm">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {deals.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-500">
                No deals yet.
              </td>
            </tr>
          )}
          {deals.map((d) => (
            <tr key={d.id}>
              <td className="px-4 py-3">{d.title}</td>
              <td className="px-4 py-3">₹{d.value?.toLocaleString()}</td>
              <td className="px-4 py-3">{d.stage}</td>
              <td className="px-4 py-3">{d.contactId || "-"}</td>
              <td className="px-4 py-3">{new Date(d.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex gap-2">
                  <button onClick={() => onEdit(d)} className="text-sm px-3 py-1 border rounded-md">Edit</button>
                  <button onClick={() => onDelete(d.id)} className="text-sm px-3 py-1 border rounded-md text-red-600">Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
