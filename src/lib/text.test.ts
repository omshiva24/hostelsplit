import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { count, joinNames, shortDate } from './text.ts';

test('joinNames reads like a sentence', () => {
  assert.equal(joinNames([]), '');
  assert.equal(joinNames(['Arjun']), 'Arjun');
  assert.equal(joinNames(['Arjun', 'Divya']), 'Arjun and Divya');
  assert.equal(joinNames(['Arjun', 'Meena', 'Divya']), 'Arjun, Meena and Divya');
});

test('count adds an s only when needed', () => {
  assert.equal(count(1, 'friend'), '1 friend');
  assert.equal(count(0, 'expense'), '0 expenses');
  assert.equal(count(4, 'friend'), '4 friends');
});

test('shortDate shows day and month', () => {
  assert.equal(shortDate('2026-12-01'), '1 Dec');
  assert.equal(shortDate('2027-01-26'), '26 Jan');
});
