import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { upiPayLink } from './upi.ts';

test('builds a UPI pay link with amount, name and note', () => {
  assert.equal(
    upiPayLink({ upi: 'meena@okicici', name: 'Meena', amount: 42050, note: 'Pondy beach weekend' }),
    'upi://pay?pa=meena@okicici&pn=Meena&am=420.50&cu=INR&tn=Pondy%20beach%20weekend',
  );
});

test('encodes names and notes so they cannot break the link', () => {
  const link = upiPayLink({ upi: 'a.k@ybl', name: 'A & K', amount: 100, note: 'Trip&am=1' })!;
  assert.ok(link.includes('pn=A%20%26%20K'));
  assert.ok(link.includes('tn=Trip%26am%3D1'));
  assert.equal(new URL(link).searchParams.get('am'), '1.00');
});

test('keeps the note short', () => {
  const link = upiPayLink({ upi: 'a.k@ybl', name: 'A', amount: 100, note: 'x'.repeat(200) })!;
  assert.equal(new URL(link).searchParams.get('tn')!.length, 50);
});

test('refuses a bad UPI ID or a bad amount', () => {
  assert.equal(upiPayLink({ upi: 'not-an-id', name: 'A', amount: 100, note: '' }), null);
  assert.equal(upiPayLink({ upi: 'a.k@ybl', name: 'A', amount: 0, note: '' }), null);
  assert.equal(upiPayLink({ upi: 'a.k@ybl', name: 'A', amount: 12.5, note: '' }), null);
});
