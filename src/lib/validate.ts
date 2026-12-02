// HostelSplit — © 2026 P Om Shiva. All rights reserved.
// Data from localStorage or a shared link is never trusted: it is checked field by field,
// and only the known fields are copied into a fresh object.
import { isValidUpiId } from './upi.ts';
import type { Expense, Group, Member } from './types.ts';

export const LIMITS = {
  groupName: 40,
  memberName: 24,
  what: 60,
  upi: 100,
  members: 30,
  expenses: 500,
  /** ₹99,99,999.99 in paise */
  amount: 999_999_999,
};

const ID = /^[A-Za-z0-9_-]{1,40}$/;
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Trim, collapse spaces, drop control characters. */
export function cleanText(text: string, max: number): string {
  return text.replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isId = (x: unknown): x is string => typeof x === 'string' && ID.test(x);
const isText = (x: unknown, max: number): x is string =>
  typeof x === 'string' && x.length <= max && cleanText(x, max) === x && x.length > 0;

function parseMember(x: unknown): Member | null {
  if (!isRecord(x) || !isId(x.id) || !isText(x.name, LIMITS.memberName)) return null;
  const upi = x.upi ?? '';
  if (typeof upi !== 'string' || (upi !== '' && !isValidUpiId(upi))) return null;
  return { id: x.id, name: x.name, upi };
}

function parseExpense(x: unknown, memberIds: Set<string>): Expense | null {
  if (!isRecord(x) || !isId(x.id) || !isText(x.what, LIMITS.what)) return null;
  const { amount, paidBy, splitAmong, date } = x;
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 1 || amount > LIMITS.amount) return null;
  if (typeof paidBy !== 'string' || !memberIds.has(paidBy)) return null;
  if (typeof date !== 'string' || !DATE.test(date)) return null;
  if (!Array.isArray(splitAmong) || splitAmong.length === 0) return null;
  if (!splitAmong.every((id) => typeof id === 'string' && memberIds.has(id))) return null;
  if (new Set(splitAmong).size !== splitAmong.length) return null;
  return { id: x.id, what: x.what, amount, paidBy, splitAmong: [...splitAmong] as string[], date };
}

/** Returns a clean Group, or null if anything is wrong. */
export function parseGroup(x: unknown): Group | null {
  if (!isRecord(x) || !isId(x.id) || !isText(x.name, LIMITS.groupName)) return null;
  if (!Array.isArray(x.members) || x.members.length > LIMITS.members) return null;
  if (!Array.isArray(x.expenses) || x.expenses.length > LIMITS.expenses) return null;

  const members: Member[] = [];
  for (const raw of x.members) {
    const m = parseMember(raw);
    if (!m || members.some((o) => o.id === m.id)) return null;
    members.push(m);
  }
  const ids = new Set(members.map((m) => m.id));
  const expenses: Expense[] = [];
  for (const raw of x.expenses) {
    const e = parseExpense(raw, ids);
    if (!e || expenses.some((o) => o.id === e.id)) return null;
    expenses.push(e);
  }
  return { id: x.id, name: x.name, members, expenses };
}
