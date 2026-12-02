// HostelSplit — © 2026 P Om Shiva. All rights reserved.
// Everything is saved on this phone only (localStorage). No server, no login.
import type { Group } from './types.ts';
import { parseGroup } from './validate.ts';

const KEY = 'hostelsplit:v1';

export type Saved = { groups: Group[]; activeId: string | null };

export function load(): Saved {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof data !== 'object' || data === null) return { groups: [], activeId: null };
    const raw = (data as { groups?: unknown }).groups;
    const groups = Array.isArray(raw) ? raw.map(parseGroup).filter((g): g is Group => g !== null) : [];
    const active = (data as { activeId?: unknown }).activeId;
    const activeId = groups.some((g) => g.id === active) ? (active as string) : (groups[0]?.id ?? null);
    return { groups, activeId };
  } catch {
    return { groups: [], activeId: null };
  }
}

export function save(saved: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Storage full or blocked (private mode): the app keeps working for this visit.
  }
}

/** Short random id like "k3f9x2q7wd". */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
}

/** Today's date as yyyy-mm-dd in the phone's own time zone. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
