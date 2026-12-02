// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { toUpiAmount } from './money.ts';
import type { Paise } from './types.ts';

/** UPI ID (VPA): something@handle, e.g. meena@okicici. Letters, digits, dot, dash, underscore before @. */
const VPA = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export function isValidUpiId(text: string): boolean {
  return VPA.test(text);
}

/**
 * upi://pay link that opens the phone's UPI app with the receiver and amount filled in.
 * pa = payee UPI ID, pn = payee name, am = amount in rupees, cu = currency, tn = note.
 * Returns null instead of a broken link.
 */
export function upiPayLink(p: { upi: string; name: string; amount: Paise; note: string }): string | null {
  if (!isValidUpiId(p.upi) || !Number.isInteger(p.amount) || p.amount <= 0) return null;
  const enc = encodeURIComponent;
  return `upi://pay?pa=${p.upi}&pn=${enc(p.name)}&am=${toUpiAmount(p.amount)}&cu=INR&tn=${enc(p.note.slice(0, 50))}`;
}
