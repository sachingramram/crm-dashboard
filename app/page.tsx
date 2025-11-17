import React from "react";
import DashboardStats from "../components/DashboardStats";

export default function Page() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-gray-500">Quick snapshot of your CRM</p>
        </div>
      </div>

      {/* Stats and charts */}
      <DashboardStats />

      {/* Small info boxes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white p-5 shadow">
          <h4 className="font-semibold">Reminders</h4>
          <p className="text-sm text-gray-500 mt-2">No reminders for today.</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow">
          <h4 className="font-semibold">Tasks</h4>
          <p className="text-sm text-gray-500 mt-2">You have 0 open tasks.</p>
        </div>
        <div className="rounded-xl bg-white p-5 shadow">
          <h4 className="font-semibold">Notes</h4>
          <p className="text-sm text-gray-500 mt-2">No pinned notes yet.</p>
        </div>
      </div>
    </div>
  );
}
