// Хуудаснуудыг хадгалах давхарга.
// Одоогоор таны хөтөч (localStorage) дээр хадгалагдана.
// Дараагийн шатанд энэ файл доторх функциудыг сервер API-аар солих хэрэгтэй —
// бусад бүх код энэ давхаргаар дамждаг тул холболт хялбар байх болно.

import type { Draft, SiteConfig } from '../types';

const SITES_KEY = 'heartlink.sites.v1';
const DRAFT_KEY = 'heartlink.draft.v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // private mode гэх мэт тохиолдолд ажилгүй үлдэнэ
  }
}

export function loadSites(): Record<string, SiteConfig> {
  return read<Record<string, SiteConfig>>(SITES_KEY, {});
}

export function getSite(slug: string): SiteConfig | null {
  return loadSites()[slug] ?? null;
}

export function saveSite(site: SiteConfig) {
  const all = loadSites();
  all[site.slug] = site;
  write(SITES_KEY, all);
}

export function loadDraft(): Draft | null {
  return read<Draft | null>(DRAFT_KEY, null);
}

export function saveDraft(draft: Draft) {
  write(DRAFT_KEY, draft);
}

/** Нэрээс уншихад тохиромжтой холбоос үүсгэнэ: narantuya-7f3k */
export function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base || 'site'}-${rand}`;
}

export function buildSiteUrl(slug: string): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?p=${encodeURIComponent(slug)}`;
}
