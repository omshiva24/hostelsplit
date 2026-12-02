import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { balances, settleUp, totals } from './settle.ts';
import type { Group, Payment } from './types.ts';

const m = (id: string) => ({ id, name: id.toUpperCase(), upi: '' });

function trip(): Group {
  return {
    id: 'g1',
    name: 'Trip',
    members: ['a', 'b', 'c', 'd'].map(m),
    expenses: [
      { id: 'e1', what: 'Bus', amount: 124000, paidBy: 'a', splitAmong: ['a', 'b', 'c', 'd'], date: '2026-12-01' },
      { id: 'e2', what: 'Lunch', amount: 96000, paidBy: 'b', splitAmong: ['a', 'b', 'c', 'd'], date: '2026-12-01' },
      { id: 'e3', what: 'Scooter', amount: 70000, paidBy: 'd', splitAmong: ['a', 'd'], date: '2026-12-02' },
    ],
  };
}

/** Apply payments to balances: everyone must end at exactly zero. */
function applyPayments(bal: Record<string, number>, payments: Payment[]) {
  const left = { ...bal };
  for (const p of payments) {
    left[p.from] += p.amount;
    left[p.to] -= p.amount;
  }
  return left;
}

/** Small seeded random generator so the "random" tests are repeatable. */
function rng(seed: number) {
  return () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
}

describe('balances', () => {
  test('paid minus share, for each person', () => {
    const bal = balances(trip());
    // a paid 1240, share 310 + 240 + 350 = 900 -> +340
    assert.deepEqual(bal, { a: 34000, b: 41000, c: -55000, d: -20000 });
  });

  test('always sums to zero', () => {
    const bal = balances(trip());
    assert.equal(Object.values(bal).reduce((s, v) => s + v, 0), 0);
  });

  test('totals: paid and share per person', () => {
    const t = totals(trip());
    assert.deepEqual(t.a, { paid: 124000, share: 90000 });
    assert.deepEqual(t.c, { paid: 0, share: 55000 });
  });
});

describe('settleUp', () => {
  test('settles the trip with at most (people − 1) payments', () => {
    const bal = balances(trip());
    const pay = settleUp(bal, ['a', 'b', 'c', 'd']);
    assert.ok(pay.length <= 3);
    assert.deepEqual(Object.values(applyPayments(bal, pay)), [0, 0, 0, 0]);
    for (const p of pay) assert.ok(Number.isInteger(p.amount) && p.amount > 0);
  });

  test('nobody owes anything -> no payments', () => {
    assert.deepEqual(settleUp({ a: 0, b: 0 }, ['a', 'b']), []);
  });

  test('refuses balances that do not add up to zero', () => {
    assert.throws(() => settleUp({ a: 100, b: -99 }, ['a', 'b']));
  });

  test('500 random groups: always exact, always at most (people − 1) payments', () => {
    const rand = rng(42);
    for (let round = 0; round < 500; round++) {
      const n = 2 + Math.floor(rand() * 9);
      const ids = Array.from({ length: n }, (_, i) => 'p' + i);
      const g: Group = { id: 'g', name: 'R', members: ids.map(m), expenses: [] };
      const count = Math.floor(rand() * 15);
      for (let i = 0; i < count; i++) {
        const among = ids.filter(() => rand() < 0.6);
        if (among.length === 0) among.push(ids[0]);
        g.expenses.push({
          id: 'e' + i,
          what: 'x',
          amount: 1 + Math.floor(rand() * 500000),
          paidBy: ids[Math.floor(rand() * n)],
          splitAmong: among,
          date: '2026-12-01',
        });
      }
      const bal = balances(g);
      const pay = settleUp(bal, ids);
      const owing = Object.values(bal).filter((v) => v !== 0).length;
      assert.ok(pay.length <= Math.max(0, owing - 1), `round ${round}: ${pay.length} payments for ${owing} people`);
      assert.ok(Object.values(applyPayments(bal, pay)).every((v) => v === 0), `round ${round} not settled`);
    }
  });
});
