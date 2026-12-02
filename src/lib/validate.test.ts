import { strict as assert } from 'node:assert';
import { describe, test } from 'node:test';
import { sampleGroup } from './sample.ts';
import { isValidUpiId } from './upi.ts';
import { cleanText, parseGroup } from './validate.ts';

const good = () => JSON.parse(JSON.stringify(sampleGroup('2026-12-01')));

describe('isValidUpiId', () => {
  test('accepts normal UPI IDs', () => {
    for (const ok of ['meena@okicici', 'arjun.k@ybl', '9876543210@paytm', 'divya_r-1@oksbi']) assert.ok(isValidUpiId(ok), ok);
  });
  test('rejects everything else', () => {
    for (const bad of ['', 'meena', '@okicici', 'meena@', 'me ena@ok', 'a@b', 'x@ok.icici', 'm@ok"><script>', 'javascript:alert(1)']) {
      assert.ok(!isValidUpiId(bad), bad);
    }
  });
});

describe('cleanText', () => {
  test('trims, collapses spaces, removes control characters, cuts to length', () => {
    assert.equal(cleanText('  Bus   tickets\n', 60), 'Bus tickets');
    assert.equal(cleanText('a\u0000b', 60), 'ab');
    assert.equal(cleanText('abcdef', 3), 'abc');
  });
});

describe('parseGroup', () => {
  test('accepts the sample group unchanged', () => {
    assert.deepEqual(parseGroup(good()), good());
  });

  test('drops unknown fields', () => {
    const g = good();
    g.isAdmin = true;
    g.members[0].evil = '<img src=x onerror=alert(1)>';
    const parsed = parseGroup(g)!;
    assert.ok(!('isAdmin' in parsed));
    assert.ok(!('evil' in parsed.members[0]));
  });

  test('rejects broken or tampered data', () => {
    const cases: Array<(g: any) => void> = [
      (g) => (g.expenses[0].amount = 10.5), // floats are not paise
      (g) => (g.expenses[0].amount = -100),
      (g) => (g.expenses[0].amount = '100'),
      (g) => (g.expenses[0].paidBy = 'nobody'),
      (g) => (g.expenses[0].splitAmong = []),
      (g) => (g.expenses[0].splitAmong = [g.members[0].id, g.members[0].id]),
      (g) => (g.expenses[0].date = '2026-13-01'),
      (g) => (g.members[0].upi = 'not a upi id'),
      (g) => (g.members[1].id = g.members[0].id),
      (g) => (g.name = ''),
      (g) => (g.name = 'x'.repeat(41)),
      (g) => (g.members = Array.from({ length: 31 }, (_, i) => ({ id: 'm' + i, name: 'M' + i, upi: '' }))),
    ];
    cases.forEach((breakIt, i) => {
      const g = good();
      breakIt(g);
      assert.equal(parseGroup(g), null, `case ${i} should be rejected`);
    });
    for (const junk of [null, 42, 'group', [], {}]) assert.equal(parseGroup(junk), null);
  });
});
