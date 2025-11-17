// lib/settings.ts
export type AppSettings = {
  appName: string;
  currency: string;
  itemsPerPage: number;
  enableNotifications: boolean;
  theme: "light" | "dark" | "system";
  companyName: string;
  contactFieldsVisible: string[]; // visible columns in contacts table
};

const SETTINGS_KEY = "crm_settings_v1";

const DEFAULTS: AppSettings = {
  appName: "CRM Dashboard",
  currency: "INR",
  itemsPerPage: 20,
  enableNotifications: true,
  theme: "system",
  companyName: "DPS Cloud Kitchen",
  contactFieldsVisible: ["name", "company", "phone", "email", "role", "createdAt"],
};

export const loadSettings = (): AppSettings => {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULTS));
      return DEFAULTS;
    }
    const parsed = JSON.parse(raw) as AppSettings;
    return { ...DEFAULTS, ...parsed };
  } catch (e) {
    console.error("loadSettings error", e);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULTS));
    return DEFAULTS;
  }
};

export const saveSettings = (s: AppSettings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch (e) {
    console.error("saveSettings error", e);
  }
};
