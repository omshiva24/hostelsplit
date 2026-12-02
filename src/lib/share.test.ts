import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { sampleGroup } from './sample.ts';
import { balances, settleUp } from './settle.ts';
import { decodeGroup, encodeGroup, groupFromHash, shareLink, whatsappSummary } from './share.ts';

const g = sampleGroup('2026-12-01');

test('encode then decode gives back the same group', () => {
  assert.deepEqual(decodeGroup(encodeGroup(g)), g);
});

test('works with Tamil, Hindi and emoji names', () => {
  const g2 = { ...g, name: 'கோவா பயணம் 🏖️', members: g.members.map((m, i) => (i === 0 ? { ...m, name: 'अर्जुन' } : m)) };
  assert.deepEqual(decodeGroup(encodeGroup(g2)), g2);
});

test('the link is URL-safe', () => {
  const link = shareLink('https://hostelsplit.vercel.app', g);
  assert.match(link, /^https:\/\/hostelsplit\.vercel\.app\/#g=[A-Za-z0-9_-]+$/);
  assert.deepEqual(groupFromHash(new URL(link).hash), g);
});

test('rejects junk and tampered links', () => {
  assert.equal(decodeGroup(''), null);
  assert.equal(decodeGroup('not base64!'), null);
  assert.equal(decodeGroup(encodeGroup(g).slice(0, -5)), null);
  const tampered = JSON.parse(JSON.stringify(g));
  tampered.expenses[0].amount = -500;
  assert.equal(decodeGroup(encodeGroup(tampered)), null);
  assert.equal(groupFromHash('#other=1'), null);
});

test('WhatsApp summary lists every payment', () => {
  const pays = settleUp(balances(g), g.members.map((m) => m.id));
  const text = whatsappSummary(g, pays, 'https://example.com/#g=x');
  assert.ok(text.startsWith('*Pondy beach weekend*'));
  assert.ok(text.includes('Total spent: ₹7,530 (6 expenses)'));
  assert.ok(text.includes('• Divya pays Karthik ₹1,337.50'));
  assert.ok(text.includes('• Arjun pays Meena ₹652.50 (UPI: meena@example)'));
  assert.equal(text.split('\n').filter((l) => l.startsWith('• ')).length, pays.length);
});
