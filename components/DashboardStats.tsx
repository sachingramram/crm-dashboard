"use client";

import React, { useEffect, useMemo, useState } from "react";
import { loadContacts, loadDeals, saveDeals } from "../lib/storage";
import { Contact, Deal } from "../types";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  Cell,
} from "recharts";

function formatMonthLabel(date: Date) {
  return date.toLocaleString(undefined, { month: "short" });
}

export default function DashboardStats() {
  // Avoid rendering client-only values during SSR:
  // mounted === false => server and initial HTML show placeholders.
  const [mounted, setMounted] = useState(false);

  // Lazy init so it does not call setState inside useEffect.
  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      return loadContacts();
    } catch {
      return [];
    }
  });
  const [deals, setDeals] = useState<Deal[]>(() => {
    try {
      return loadDeals();
    } catch {
      return [];
    }
  });

  useEffect(() => {
    // mark mounted on client
    setMounted(true);
  }, []);

  // persist whenever deals change
  useEffect(() => {
    // we still persist even if not mounted (safe)
    saveDeals(deals);
  }, [deals]);

  // compute totals (these are computed but only shown after mount)
  const totalContacts = contacts.length;
  const openDeals = deals.filter((d) => d.stage !== "Lost" && d.stage !== "Won").length;
  const monthRevenue = deals
    .filter((d) => {
      const dt = new Date(d.createdAt);
      const now = new Date();
      return dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth() && d.stage === "Won";
    })
    .reduce((s, d) => s + (d.value || 0), 0);

  // revenue for last 6 months (won deals only)
  const revenueSeries = useMemo(() => {
    const now = new Date();
    const buckets: { label: string; month: number; year: number; revenue: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({ label: formatMonthLabel(dt), month: dt.getMonth(), year: dt.getFullYear(), revenue: 0 });
    }

    deals.forEach((d) => {
      const dt = new Date(d.createdAt);
      const bucket = buckets.find((b) => b.month === dt.getMonth() && b.year === dt.getFullYear());
      if (bucket && d.stage === "Won") {
        bucket.revenue += d.value || 0;
      }
    });

    return buckets.map((b) => ({ name: b.label, revenue: Math.round(b.revenue) }));
  }, [deals]);

  // deal value by stage
  const stageBuckets = useMemo(() => {
    const map: Record<string, number> = { Prospect: 0, Negotiation: 0, Won: 0, Lost: 0 };
    deals.forEach((d) => {
      map[d.stage] = (map[d.stage] || 0) + (d.value || 0);
    });
    return Object.entries(map).map(([stage, value]) => ({ stage, value }));
  }, [deals]);

  // demo: add random deal (client only)
  const addRandomDeal = () => {
    const contact = contacts[Math.floor(Math.random() * contacts.length)] || undefined;
    const newDeal: Deal = {
      id: `d_${Date.now()}`,
      title: "Quick Demo Deal",
      value: Math.round(Math.random() * 50000 + 5000),
      stage: ["Prospect", "Negotiation", "Won", "Lost"][Math.floor(Math.random() * 4)] as Deal["stage"],
      contactId: contact?.id,
      createdAt: new Date().toISOString(),
    };
    const updated = [newDeal, ...deals];
    setDeals(updated);
    saveDeals(updated);
  };

  const COLORS = ["#60a5fa", "#34d399", "#f59e0b", "#f87171"];

  // Render placeholders if not mounted to avoid hydration mismatch
  const contactDisplay = mounted ? totalContacts : "—";
  const openDealsDisplay = mounted ? openDeals : "—";
  const monthRevenueDisplay = mounted ? `₹${monthRevenue.toLocaleString()}` : "—";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Total Contacts</div>
          <div className="text-3xl font-bold mt-2">{contactDisplay}</div>
          <div className="text-xs text-gray-400 mt-2">Contacts added so far</div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Open Deals</div>
          <div className="text-3xl font-bold mt-2">{openDealsDisplay}</div>
          <div className="text-xs text-gray-400 mt-2">Deals in Prospect or Negotiation</div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Month Revenue (Won)</div>
          <div className="text-3xl font-bold mt-2">{monthRevenueDisplay}</div>
          <div className="text-xs text-gray-400 mt-2">Revenue from won deals this month</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Revenue — last 6 months</h3>
            <button onClick={addRandomDeal} className="text-sm px-3 py-1 border rounded-md">Add demo deal</button>
          </div>

          <div style={{ height: 260 }}>
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueSeries} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                  <Line type="monotone" dataKey="revenue" stroke="#0ea5a4" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              // lightweight placeholder box matching chart height
              <div className="w-full h-full flex items-center justify-center text-gray-400">Loading chart…</div>
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <h3 className="font-semibold mb-3">Deal value by stage</h3>
          <div style={{ height: 260 }}>
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageBuckets} margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="stage" />
                  <YAxis />
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="value">
                    {stageBuckets.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">Loading chart…</div>
            )}
          </div>

          <div className="text-xs text-gray-500 mt-3">Only deals that exist in local storage are counted.</div>
        </div>
      </div>
    </div>
  );
}
