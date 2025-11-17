import React from "react";

export default function Topbar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="w-full bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 rounded-md bg-gray-100">☰</button>
        <div>
          <h4 className="text-sm text-gray-600">Welcome back</h4>
          <div className="text-lg font-semibold">Sachin — CRM</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2">
          <input
            className="border rounded-md px-3 py-1 text-sm"
            placeholder="Search contacts, deals..."
          />
        </div>
        <div className="flex items-center gap-3">
          <button className="text-sm px-3 py-1 rounded-md border">New</button>
          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">SP</div>
        </div>
      </div>
    </header>
  );
}
