"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Topbar (client) — mobile hamburger + safe effects
 *
 * Fixes:
 * - dependency array size must remain constant (use pathname-only effect)
 * - avoid synchronous setState in effect (use setTimeout)
 * - still closes on outside click, Escape, and route change
 */

export default function Topbar({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(open);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  // keep ref in sync with state
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // SAFE: Close on route change — dependency array stable (pathname only)
  useEffect(() => {
    // only schedule close if menu currently open
    if (!openRef.current) return;
    const id = setTimeout(() => {
      // double-check ref before updating
      if (openRef.current) setOpen(false);
    }, 0);
    return () => clearTimeout(id);
  }, [pathname]); // always exactly one dependency

  // Outside click + Escape key — only active while open
  useEffect(() => {
    if (!open) return;

    function onDocClick(e: MouseEvent) {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (btnRef.current?.contains(t)) return;
      setOpen(false);
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]); // fine — this dependency array size doesn't change

  return (
    <header className="w-full bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between relative">
      <div className="flex items-center gap-4">

        {/* MOBILE HAMBURGER */}
        <div className="relative">
          <button
            ref={btnRef}
            onClick={() => setOpen((s) => !s)}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
            className="md:hidden p-2 rounded-md bg-gray-100"
          >
            ☰
          </button>

          {/* MOBILE MENU */}
          <div
            id="mobile-nav-panel"
            ref={panelRef}
            className={`absolute left-0 mt-2 w-52 z-50 rounded-md bg-white shadow-lg ring-1 ring-black/10 transition-all origin-top ${
              open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
            }`}
          >
            <nav className="flex flex-col py-2" aria-label="Mobile navigation">
              <MobileLink href="/" label="Overview" onClick={() => setOpen(false)} />
              <MobileLink href="/contacts" label="Contacts" onClick={() => setOpen(false)} />
              <MobileLink href="/deals" label="Deals" onClick={() => setOpen(false)} />
              <MobileLink href="/analytics" label="Analytics" onClick={() => setOpen(false)} />
              <MobileLink href="/settings" label="Settings" onClick={() => setOpen(false)} />
            </nav>
          </div>
        </div>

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

function MobileLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
    >
      {label}
    </Link>
  );
}
