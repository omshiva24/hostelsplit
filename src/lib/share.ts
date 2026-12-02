// HostelSplit — © 2026 P Om Shiva. All rights reserved.
// A group travels inside the link itself (after #), so no server ever sees it.
import { formatRupees } from './money.ts';
import type { Group, Payment } from './types.ts';
import { parseGroup } from './validate.ts';

/** Group -> compact text safe for a URL (base64url of UTF-8 JSON). */
export function encodeGroup(group: Group): string {
  const bytes = new TextEncoder().encode(JSON.stringify(group));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** The reverse of encodeGroup. Anything broken or tampered with gives null. */
export function decodeGroup(text: string): Group | null {
  if (!/^[A-Za-z0-9_-]{1,200000}$/.test(text)) return null;
  try {
    const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return parseGroup(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    return null;
  }
}

export function shareLink(origin: string, group: Group): string {
  return `${origin}/#g=${encodeGroup(group)}`;
}

/** Read a shared group from location.hash ("#g=..."). */
export function groupFromHash(hash: string): Group | null {
  const match = /^#g=(.+)$/.exec(hash);
  return match ? decodeGroup(match[1]) : null;
}

/** Plain text that reads well in WhatsApp. */
export function whatsappSummary(group: Group, payments: Payment[], link: string): string {
  const name = (id: string) => group.members.find((m) => m.id === id)?.name ?? 'Someone';
  const total = group.expenses.reduce((s, e) => s + e.amount, 0);
  const lines = [`*${group.name}*`, `Total spent: ${formatRupees(total)} (${group.expenses.length} expenses)`, ''];
  if (payments.length === 0) {
    lines.push('Everyone is square.');
  } else {
    lines.push('*Settle up:*');
    for (const p of payments) {
      const to = group.members.find((m) => m.id === p.to);
      lines.push(`• ${name(p.from)} pays ${name(p.to)} ${formatRupees(p.amount)}${to?.upi ? ` (UPI: ${to.upi})` : ''}`);
    }
  }
  lines.push('', `See the details: ${link}`, 'Made with HostelSplit');
  return lines.join('\n');
}
