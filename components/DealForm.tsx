"use client";

import React, { useState } from "react";
import { Deal } from "../types";

type Props = {
  initial?: Partial<Deal>;
  onCancel: () => void;
  onSave: (d: Deal) => void;
};

export default function DealForm({ initial = {}, onCancel, onSave }: Props) {
  const [title, setTitle] = useState(initial.title || "");
  const [value, setValue] = useState<number>(initial.value || 0);
  const [stage, setStage] = useState<Deal["stage"]>(initial.stage || "Prospect");
  const [contactId, setContactId] = useState(initial.contactId || "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const id = (initial as Deal).id || `d_${Date.now()}`;
    const createdAt = (initial as Deal)?.createdAt || new Date().toISOString();
    const deal: Deal = { id, title, value, stage, contactId, createdAt };
    onSave(deal);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-md px-3 py-2" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">Value</label>
          <input type="number" required value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-full border rounded-md px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Stage</label>
          <select value={stage} onChange={(e) => setStage(e.target.value as Deal["stage"])} className="w-full border rounded-md px-3 py-2">
            <option>Prospect</option>
            <option>Negotiation</option>
            <option>Won</option>
            <option>Lost</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Contact ID (optional)</label>
        <input value={contactId} onChange={(e) => setContactId(e.target.value)} className="w-full border rounded-md px-3 py-2" />
        <p className="text-xs text-gray-400 mt-1">Optional: link to a contact (use id from contacts list)</p>
      </div>

      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-md">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-accent text-white rounded-md">Save Deal</button>
      </div>
    </form>
  );
}
