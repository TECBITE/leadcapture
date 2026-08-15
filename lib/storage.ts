export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or unavailable
  }
}

export const STORAGE_KEYS = {
  events: 'lc_events',
  booths: 'lc_booths',
  products: 'lc_products',
  leads: 'lc_leads',
  notes: 'user_notes',
  webhookUrl: 'gasWebhookUrl',
  darkMode: 'lc_dark_mode',
  locale: 'lc_locale',
  pinnedTz: 'user_pinned_tz',
} as const;
