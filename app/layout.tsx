import "./globals.css";
import React from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
 

export const metadata = {
  title: "CRM Dashboard",
  description: "Classic professional CRM Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">

        {/* Mobile: compact NavBar (hamburger top-left) */}
         

        {/* Mobile: Topbar under NavBar */}
        <div className="lg:hidden">
          <Topbar />
        </div>

        {/* Desktop: Sidebar + Topbar + Content */}
        <div className="hidden lg:flex min-h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col">
            <Topbar />
            <main className="p-4 md:p-6">{children}</main>
          </div>
        </div>

        {/* Mobile content (when lg:hidden, content rendered below Topbar) */}
        <div className="lg:hidden px-0">
          <main className="p-4 md:p-6">{children}</main>
        </div>

      </body>
    </html>
  );
}
