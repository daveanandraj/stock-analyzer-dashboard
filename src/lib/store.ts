import { AppSettings, WatchlistItem, AnalysisResult } from "./types";

const KEYS = {
  settings: "sa_settings",
  watchlist: "sa_watchlist",
  analyses: "sa_analyses",
  recentSearches: "sa_recent_searches",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

const DEFAULT_SETTINGS: AppSettings = {
  apiKey: "",
  theme: "dark",
  defaultMarket: "US",
};

export const store = {
  getSettings(): AppSettings {
    return read(KEYS.settings, DEFAULT_SETTINGS);
  },
  saveSettings(settings: AppSettings): void {
    write(KEYS.settings, settings);
  },
  getApiKey(): string {
    return this.getSettings().apiKey;
  },
  setApiKey(key: string): void {
    const settings = this.getSettings();
    settings.apiKey = key;
    this.saveSettings(settings);
  },

  getWatchlist(): WatchlistItem[] {
    return read(KEYS.watchlist, []);
  },
  addToWatchlist(item: WatchlistItem): void {
    const list = this.getWatchlist();
    if (!list.some((i) => i.symbol === item.symbol)) {
      list.push(item);
      write(KEYS.watchlist, list);
    }
  },
  removeFromWatchlist(symbol: string): void {
    const list = this.getWatchlist().filter((i) => i.symbol !== symbol);
    write(KEYS.watchlist, list);
  },
  isInWatchlist(symbol: string): boolean {
    return this.getWatchlist().some((i) => i.symbol === symbol);
  },

  getAnalyses(): AnalysisResult[] {
    return read(KEYS.analyses, []);
  },
  saveAnalysis(result: AnalysisResult): void {
    const list = this.getAnalyses();
    const idx = list.findIndex((r) => r.symbol === result.symbol);
    if (idx >= 0) list[idx] = result;
    else list.unshift(result);
    if (list.length > 50) list.pop();
    write(KEYS.analyses, list);
  },

  getRecentSearches(): string[] {
    return read(KEYS.recentSearches, []);
  },
  addRecentSearch(symbol: string): void {
    const list = this.getRecentSearches().filter((s) => s !== symbol);
    list.unshift(symbol);
    if (list.length > 10) list.pop();
    write(KEYS.recentSearches, list);
  },
};
