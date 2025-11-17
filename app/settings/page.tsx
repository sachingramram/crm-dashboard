"use client";

import React from "react";
import { loadSettings, saveSettings, AppSettings } from "../../lib/settings";

export default function SettingsPage() {
  // lazy initialize from loadSettings() — avoids setState inside useEffect
  const [settings, setSettings] = React.useState<AppSettings>(() => {
    try {
      return loadSettings();
    } catch {
      // fallback in case of error
      return {
        appName: "CRM Dashboard",
        currency: "INR",
        itemsPerPage: 20,
        enableNotifications: true,
        theme: "system",
        companyName: "DPS Cloud Kitchen",
        contactFieldsVisible: ["name", "company", "phone", "email", "role", "createdAt"],
      } as AppSettings;
    }
  });

  function update<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    const next: AppSettings = { ...settings, [key]: value } as AppSettings;
    setSettings(next);
    saveSettings(next);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Settings</h2>
        <p className="text-sm text-gray-500">Application preferences and display options.</p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow space-y-4">
        <div>
          <label className="block text-sm font-medium">App Name</label>
          <input
            className="w-full border rounded-md px-3 py-2"
            value={settings.appName}
            onChange={(e) => update("appName", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium">Currency</label>
            <input
              className="w-full border rounded-md px-3 py-2"
              value={settings.currency}
              onChange={(e) => update("currency", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Items per page</label>
            <input
              type="number"
              className="w-full border rounded-md px-3 py-2"
              value={settings.itemsPerPage}
              onChange={(e) => update("itemsPerPage", Number(e.target.value || 10))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Theme</label>
            <select
              className="w-full border rounded-md px-3 py-2"
              value={settings.theme}
              onChange={(e) => update("theme", e.target.value as AppSettings["theme"])}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium">Company Name</label>
            <input
              className="w-full border rounded-md px-3 py-2"
              value={settings.companyName}
              onChange={(e) => update("companyName", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Enable Notifications</label>
            <div className="mt-2">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.enableNotifications}
                  onChange={(e) => update("enableNotifications", e.target.checked)}
                />
                <span className="text-sm">Allow desktop & in-app notifications</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium">Visible contact fields (comma separated)</label>
          <input
            className="w-full border rounded-md px-3 py-2"
            value={settings.contactFieldsVisible.join(",")}
            onChange={(e) => update("contactFieldsVisible", e.target.value.split(",").map(s => s.trim()))}
          />
          <p className="text-xs text-gray-400 mt-1">e.g. name,company,phone,email,role,createdAt</p>
        </div>
      </div>
    </div>
  );
}
