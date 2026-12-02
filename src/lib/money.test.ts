import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { formatRupees, parseRupees, splitEqually, toUpiAmount } from './money.ts';

describe('parseRupees', () => {
  test('reads whole rupees and paise', () => {
    assert.equal(parseRupees('120'), 12000);
    assert.equal(parseRupees('120.5'), 12050);
    assert.equal(parseRupees('120.05'), 12005);
    assert.equal(parseRupees(' 1,240 '), 124000);
    assert.equal(parseRupees('0.01'), 1);
  });

  test('never uses floating point: 0.1 + 0.2 style inputs stay exact', () => {
    assert.equal(parseRupees('0.29'), 29); // 0.29 * 100 = 28.999999999999996 in floats
    assert.equal(parseRupees('1.15'), 115);
  });

  test('rejects anything that is not a plain positive amount', () => {
    for (const bad of ['', 'abc', '-5', '0', '0.00', '1.234', '1e5', '12..5', '₹50', '99999999']) {
      assert.equal(parseRupees(bad), null, `should reject "${bad}"`);
    }
  });
});

describe('formatRupees', () => {
  test('uses Indian digit grouping and hides .00', () => {
    assert.equal(formatRupees(12000), '₹120');
    assert.equal(formatRupees(12050), '₹120.50');
    assert.equal(formatRupees(12345678), '₹1,23,456.78');
    assert.equal(formatRupees(0), '₹0');
    assert.equal(formatRupees(-4205), '−₹42.05');
  });
});

describe('toUpiAmount', () => {
  test('always has two decimals', () => {
    assert.equal(toUpiAmount(42000), '420.00');
    assert.equal(toUpiAmount(5), '0.05');
  });
});

describe('splitEqually', () => {
  test('₹100 between 3 people adds up to exactly ₹100', () => {
    const parts = splitEqually(10000, 3);
    assert.deepEqual(parts, [3334, 3333, 3333]);
    assert.equal(parts.reduce((a, b) => a + b, 0), 10000);
  });

  test('parts never differ by more than 1 paisa', () => {
    for (let total = 1; total < 2000; total += 37) {
      for (let n = 1; n <= 9; n++) {
        const parts = splitEqually(total, n);
        assert.equal(parts.reduce((a, b) => a + b, 0), total);
        assert.ok(Math.max(...parts) - Math.min(...parts) <= 1);
      }
    }
  });

  test('rejects bad input', () => {
    assert.throws(() => splitEqually(100, 0));
    assert.throws(() => splitEqually(10.5, 2));
  });
});
