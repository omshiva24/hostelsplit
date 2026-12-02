// HostelSplit — © 2026 P Om Shiva. All rights reserved.
// All money is whole paise (integers). Floats like 0.29 * 100 = 28.999… never touch an amount.
import type { Paise } from './types.ts';

/** Up to ₹99,99,999.99 with at most 2 decimal places. Commas allowed. */
const RUPEES = /^(\d{1,7})(?:\.(\d{1,2}))?$/;

/** "120.5" -> 12050 paise. Returns null for anything that is not a plain positive amount. */
export function parseRupees(text: string): Paise | null {
  const match = RUPEES.exec(text.trim().replace(/,/g, ''));
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return paise > 0 ? paise : null;
}

/** 12345678 -> "₹1,23,456.78"; whole rupees drop the ".00". */
export function formatRupees(amount: Paise): string {
  const abs = Math.abs(amount);
  const rupees = Math.floor(abs / 100).toLocaleString('en-IN');
  const paise = abs % 100;
  return `${amount < 0 ? '−' : ''}₹${rupees}${paise ? '.' + String(paise).padStart(2, '0') : ''}`;
}

/** UPI links need the amount with exactly two decimals: 42000 -> "420.00". */
export function toUpiAmount(amount: Paise): string {
  return `${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, '0')}`;
}

/** Split a total into `count` parts that add up exactly; the first parts get the leftover paise. */
export function splitEqually(total: Paise, count: number): Paise[] {
  if (!Number.isInteger(total) || total < 0) throw new Error('total must be whole paise');
  if (!Number.isInteger(count) || count < 1) throw new Error('count must be at least 1');
  const base = Math.floor(total / count);
  const extra = total % count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}
