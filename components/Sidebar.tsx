"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";

const NavItem: React.FC<{ href: string; label: string }> = ({ href, label }) => {
  const path = usePathname();
  const active = path?.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-4 py-2 rounded-md ${
        active
          ? "bg-gray-100 font-medium"
          : "text-gray-700 hover:bg-gray-50"
      }`}
    >
      <span className="text-sm">{label}</span>
    </Link>
  );
};

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col w-64 p-4 border-r border-gray-100 bg-white">
      <div className="mb-6">
        <h2 className="text-xl font-bold">CRM Dashboard</h2>
        <p className="text-sm text-gray-500">Classic · Professional</p>
      </div>

      <nav className="flex-1 space-y-1">
        <NavItem href="/" label="Overview" />
        <NavItem href="/contacts" label="Contacts" />
        <NavItem href="/deals" label="Deals" />
        <NavItem href="/analytics" label="Analytics" />
        <NavItem href="/settings" label="Settings" />
      </nav>

      <div className="mt-6 text-sm text-gray-500">
        © {new Date().getFullYear()} DPS Cloud Kitchen
      </div>
    </aside>
  );
}
