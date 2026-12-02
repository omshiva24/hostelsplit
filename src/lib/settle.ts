// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { splitEqually } from './money.ts';
import type { Group, Paise, Payment } from './types.ts';

/** How much each person paid, and their fair share of everything. */
export function totals(group: Group): Record<string, { paid: Paise; share: Paise }> {
  const result: Record<string, { paid: Paise; share: Paise }> = {};
  for (const m of group.members) result[m.id] = { paid: 0, share: 0 };
  for (const e of group.expenses) {
    result[e.paidBy].paid += e.amount;
    const parts = splitEqually(e.amount, e.splitAmong.length);
    e.splitAmong.forEach((id, i) => (result[id].share += parts[i]));
  }
  return result;
}

/** Balance = paid − share. Positive: gets money back. Negative: owes money. Always sums to zero. */
export function balances(group: Group): Record<string, Paise> {
  const t = totals(group);
  return Object.fromEntries(Object.entries(t).map(([id, { paid, share }]) => [id, paid - share]));
}

/**
 * Turn balances into a short list of payments.
 * Greedy: the person who owes the most pays the person owed the most, as much as possible.
 * Every payment clears at least one person, so there are never more than (people with a balance − 1) payments.
 * `order` (member order) only breaks ties, so the result is the same every time.
 */
export function settleUp(bal: Record<string, Paise>, order: string[]): Payment[] {
  const sum = Object.values(bal).reduce((s, v) => s + v, 0);
  if (sum !== 0) throw new Error(`balances must add up to zero, got ${sum}`);
  const rank = (id: string) => order.indexOf(id);
  const byAmount = (a: { id: string; amt: Paise }, b: { id: string; amt: Paise }) => b.amt - a.amt || rank(a.id) - rank(b.id);

  const getters = Object.entries(bal).filter(([, v]) => v > 0).map(([id, v]) => ({ id, amt: v })).sort(byAmount);
  const owers = Object.entries(bal).filter(([, v]) => v < 0).map(([id, v]) => ({ id, amt: -v })).sort(byAmount);

  const payments: Payment[] = [];
  let g = 0;
  let o = 0;
  while (g < getters.length && o < owers.length) {
    const amount = Math.min(getters[g].amt, owers[o].amt);
    payments.push({ from: owers[o].id, to: getters[g].id, amount });
    getters[g].amt -= amount;
    owers[o].amt -= amount;
    if (getters[g].amt === 0) g++;
    if (owers[o].amt === 0) o++;
  }
  return payments;
}
