"use client";

import React, { useEffect, useMemo, useState } from "react";
import { loadContacts, loadDeals } from "../../lib/storage";
import { Contact, Deal } from "../../types";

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
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#60a5fa", "#34d399", "#f59e0b", "#f87171", "#a78bfa", "#fb7185", "#f97316"];

function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: "short", year: "2-digit" });
}

export default function AnalyticsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);

  useEffect(() => {
    setContacts(loadContacts());
    setDeals(loadDeals());
  }, []);

  // Revenue per month for last 12 months (won deals only)
  const revenueSeries = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${dt.getFullYear()}-${dt.getMonth()}`, label: monthLabel(dt), revenue: 0 });
    }
    deals.forEach((d) => {
      if (d.stage !== "Won") return;
      const dt = new Date(d.createdAt);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) bucket.revenue += d.value || 0;
    });
    return months.map((m) => ({ name: m.label, revenue: Math.round(m.revenue) }));
  }, [deals]);

  // Deals by stage (count & value)
  const dealsByStage = useMemo(() => {
    const map: Record<string, { count: number; value: number }> = {};
    deals.forEach((d) => {
      if (!map[d.stage]) map[d.stage] = { count: 0, value: 0 };
      map[d.stage].count += 1;
      map[d.stage].value += d.value || 0;
    });
    return Object.entries(map).map(([stage, data]) => ({ stage, ...data }));
  }, [deals]);

  // Contacts by company (top 8)
  const contactsByCompany = useMemo(() => {
    const map: Record<string, number> = {};
    contacts.forEach((c) => {
      map[c.company] = (map[c.company] || 0) + 1;
    });
    const arr = Object.entries(map).map(([company, count]) => ({ company, count }));
    arr.sort((a, b) => b.count - a.count);
    return arr.slice(0, 8);
  }, [contacts]);

  // table summary stats
  const totalContacts = contacts.length;
  const totalDeals = deals.length;
  const totalWonValue = deals.filter(d => d.stage === "Won").reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Analytics</h2>
        <p className="text-sm text-gray-500">Insights over generated dataset (contacts & deals).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Total Contacts</div>
          <div className="text-3xl font-bold mt-2">{totalContacts}</div>
          <div className="text-xs text-gray-400 mt-2">Contacts seeded into localStorage</div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Total Deals</div>
          <div className="text-3xl font-bold mt-2">{totalDeals}</div>
          <div className="text-xs text-gray-400 mt-2">All stages included</div>
        </div>
        <div className="rounded-xl bg-white p-5 shadow">
          <div className="text-sm text-gray-500">Total Won Value</div>
          <div className="text-3xl font-bold mt-2">₹{totalWonValue.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mt-2">Sum of values for Won deals</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <h3 className="font-semibold mb-3">Revenue — last 12 months (Won deals)</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
                <Line type="monotone" dataKey="revenue" stroke="#0ea5a4" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 shadow">
          <h3 className="font-semibold mb-3">Deals by stage (count)</h3>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dealsByStage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="stage" />
                <YAxis />
                <Tooltip formatter={(v: number) => `${v.toLocaleString()}`} />
                <Bar dataKey="count">
                  {dealsByStage.map((entry, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-white p-5 shadow">
        <h3 className="font-semibold mb-3">Contacts by company (top)</h3>
        <div className="flex flex-col lg:flex-row gap-4">
          <div style={{ width: 300, height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={contactsByCompany}
                  dataKey="count"
                  nameKey="company"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={4}
                  label={(entry) => `${entry.company} (${entry.count})`}
                >
                  {contactsByCompany.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="min-w-full divide-y">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm">Company</th>
                  <th className="px-4 py-2 text-right text-sm">Contacts</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {contactsByCompany.map((c, idx) => (
                  <tr key={c.company}>
                    <td className="px-4 py-2">{c.company}</td>
                    <td className="px-4 py-2 text-right">{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
