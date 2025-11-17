"use client";

import React, { useMemo, useState } from "react";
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

/** ----- Types ----- */
type MonthData = { key: string; name: string; revenue: number };
type StageBucket = { stage: string; count: number; value: number };
type CompanyCount = { company: string; count: number };

// Typed label payload (⚡ fixes no-explicit-any)
interface PieLabelPayload {
  payload: {
    company: string;
    count: number;
  };
}

/** ----- Helpers ----- */
const COLORS = ["#60a5fa", "#34d399", "#f59e0b", "#f87171", "#a78bfa", "#fb7185", "#f97316"];

function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: "short", year: "2-digit" });
}

/** ----- Component ----- */
export default function AnalyticsPage() {
  const [contacts] = useState<Contact[]>(() => {
    try {
      return loadContacts();
    } catch {
      return [];
    }
  });

  const [deals] = useState<Deal[]>(() => {
    try {
      return loadDeals();
    } catch {
      return [];
    }
  });

  // Revenue (last 12 months)
  const revenueSeries = useMemo(() => {
    const now = new Date();
    const months: MonthData[] = [];

    for (let i = 11; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${dt.getFullYear()}-${dt.getMonth()}`,
        name: monthLabel(dt),
        revenue: 0,
      });
    }

    deals.forEach((d) => {
      if (d.stage !== "Won") return;
      const dt = new Date(d.createdAt);
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) bucket.revenue += d.value || 0;
    });

    return months.map((m) => ({
      name: m.name,
      revenue: Math.round(m.revenue),
    }));
  }, [deals]);

  // Deals by stage
  const dealsByStage: StageBucket[] = useMemo(() => {
    const map: Record<string, { count: number; value: number }> = {};

    deals.forEach((d) => {
      const key = d.stage ?? "Unknown";
      if (!map[key]) map[key] = { count: 0, value: 0 };
      map[key].count += 1;
      map[key].value += d.value || 0;
    });

    return Object.entries(map).map(([stage, v]) => ({
      stage,
      count: v.count,
      value: Math.round(v.value),
    }));
  }, [deals]);

  // Contacts by company
  const contactsByCompany: CompanyCount[] = useMemo(() => {
    const map: Record<string, number> = {};

    contacts.forEach((c) => {
      const company = (c.company && c.company.trim()) || "Unknown";
      map[company] = (map[company] || 0) + 1;
    });

    return Object.entries(map)
      .map(([company, count]) => ({ company, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [contacts]);

  const totalContacts = contacts.length;
  const totalDeals = deals.length;
  const totalWonValue = deals
    .filter((d) => d.stage === "Won")
    .reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Analytics</h2>
        <p className="text-sm text-gray-500">Insights from contacts and deals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <StatCard label="Total Contacts" value={totalContacts} />
        <StatCard label="Total Deals" value={totalDeals} />
        <StatCard label="Total Won Value" value={`₹${totalWonValue.toLocaleString()}`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue Chart */}
        <ChartCard title="Revenue — last 12 months">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueSeries}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v: number) => `₹${v.toLocaleString()}`} />
              <Line type="monotone" dataKey="revenue" stroke="#0ea5a4" strokeWidth={3} dot />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Deals by Stage */}
        <ChartCard title="Deals by stage">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dealsByStage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count">
                {dealsByStage.map((entry, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Contacts by company */}
      <ChartCard title="Contacts by company (top)">
        <div className="flex flex-col lg:flex-row gap-4">
          <div style={{ width: 300, height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
  data={contactsByCompany}
  dataKey="count"
  nameKey="company"
  innerRadius={50}
  outerRadius={100}
  paddingAngle={4}
  // typed safely: props is unknown, then narrow to expected payload shape
  label={(props: unknown) => {
    const payload = (props as { payload?: CompanyCount }).payload;
    return payload ? `${payload.company} (${payload.count})` : "";
  }}
>
  {contactsByCompany.map((entry, idx) => (
    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
  ))}
</Pie>

                <Tooltip />
                <Legend />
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
                  <tr key={idx}>
                    <td className="px-4 py-2">{c.company}</td>
                    <td className="px-4 py-2 text-right">{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ChartCard>
    </div>
  );
}

/** Small stat card component */
function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </div>
  );
}

/** Chart section wrapper */
function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow">
      <h3 className="font-semibold mb-3">{title}</h3>
      <div style={{ height: 320 }}>{children}</div>
    </div>
  );
}
