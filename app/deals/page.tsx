"use client";

import React, { useEffect, useState } from "react";
import Modal from "../../components/Modal";
import DealForm from "../../components/DealForm";
import DealsTable from "../../components/DealsTable";
import { Deal } from "../../types";
import { loadDeals, saveDeals } from "../../lib/storage";

export default function DealsPage() {
  // lazy initialize from localStorage to avoid setState inside an effect
  const [deals, setDeals] = useState<Deal[]>(() => {
    try {
      return loadDeals();
    } catch {
      return [];
    }
  });

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Deal | null>(null);

  useEffect(() => {
    saveDeals(deals);
  }, [deals]);

  function handleSave(d: Deal) {
    setDeals((prev) => {
      const exists = prev.find((p) => p.id === d.id);
      if (exists) return prev.map((p) => (p.id === d.id ? d : p));
      return [d, ...prev];
    });
    setOpen(false);
    setEditing(null);
  }

  function handleEdit(d: Deal) {
    setEditing(d);
    setOpen(true);
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this deal?")) return;
    setDeals((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Deals</h2>
          <p className="text-sm text-gray-500">View and manage your deals</p>
        </div>

        <div>
          <button
            onClick={() => { setEditing(null); setOpen(true); }}
            className="px-4 py-2 bg-accent text-white rounded-md"
          >
            Add Deal
          </button>
        </div>
      </div>

      <DealsTable deals={deals} onEdit={handleEdit} onDelete={handleDelete} />

      <Modal open={open} onClose={() => { setOpen(false); setEditing(null); }} title={editing ? "Edit Deal" : "New Deal"}>
        <DealForm initial={editing ?? undefined} onCancel={() => { setOpen(false); setEditing(null); }} onSave={handleSave} />
      </Modal>
    </div>
  );
}
