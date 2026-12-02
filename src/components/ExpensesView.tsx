// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { useState, type FormEvent } from 'react';
import { formatRupees, parseRupees, splitEqually } from '../lib/money.ts';
import { newId, today } from '../lib/store.ts';
import { joinNames, shortDate } from '../lib/text.ts';
import type { Group } from '../lib/types.ts';
import { isValidUpiId } from '../lib/upi.ts';
import { cleanText, LIMITS } from '../lib/validate.ts';

type Props = {
  group: Group;
  onChange: (change: (g: Group) => Group) => void;
  notify: (message: string) => void;
};

export function ExpensesView(props: Props) {
  const ready = props.group.members.length >= 2;
  return ready ? (
    <>
      <AddExpense {...props} />
      <Ledger {...props} />
      <Friends {...props} />
    </>
  ) : (
    <Friends {...props} />
  );
}

function AddExpense({ group, onChange, notify }: Props) {
  const ids = group.members.map((m) => m.id);
  const [what, setWhat] = useState('');
  const [amountText, setAmountText] = useState('');
  const [paidBy, setPaidBy] = useState(ids[0]);
  const [left, setLeft] = useState<string[]>([]); // people NOT in this split, so new friends are in by default
  const [date, setDate] = useState(today());
  const [error, setError] = useState('');

  const payer = ids.includes(paidBy) ? paidBy : ids[0];
  const among = ids.filter((id) => !left.includes(id));
  const amount = parseRupees(amountText);

  let preview = '';
  if (amount && among.length > 0) {
    const parts = splitEqually(amount, among.length);
    const hi = Math.max(...parts);
    const lo = Math.min(...parts);
    preview = hi === lo ? formatRupees(hi) : `${formatRupees(hi)} or ${formatRupees(lo)}`;
  }

  function toggle(id: string) {
    setLeft((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  }

  function add(ev: FormEvent) {
    ev.preventDefault();
    const clean = cleanText(what, LIMITS.what);
    if (!clean) return setError('Write what this was for, like "Bus tickets".');
    if (!amount) return setError('Write the amount in rupees, like 450 or 450.50.');
    if (among.length === 0) return setError('Pick at least one person to split with.');
    if (group.expenses.length >= LIMITS.expenses) return setError(`A group can hold up to ${LIMITS.expenses} expenses.`);
    const when = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today();
    onChange((g) => ({
      ...g,
      expenses: [...g.expenses, { id: newId(), what: clean, amount, paidBy: payer, splitAmong: among, date: when }],
    }));
    setWhat('');
    setAmountText('');
    setLeft([]);
    setError('');
    notify(`Added ${clean}, ${formatRupees(amount)}`);
  }

  return (
    <section className="section">
      <h2>Add an expense</h2>
      <form className="chit" onSubmit={add} noValidate>
        <label className="field">
          <span className="field-label">What was it for?</span>
          <input value={what} onChange={(e) => setWhat(e.target.value)} maxLength={LIMITS.what} placeholder="Bus tickets" autoComplete="off" />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field-label">Amount in ₹</span>
            <input value={amountText} onChange={(e) => setAmountText(e.target.value)} inputMode="decimal" placeholder="0" autoComplete="off" />
          </label>
          <label className="field">
            <span className="field-label">Paid by</span>
            <select value={payer} onChange={(e) => setPaidBy(e.target.value)}>
              {group.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>Split equally between</legend>
          <div className="chips">
            {group.members.map((m) => (
              <button key={m.id} type="button" className="chip" aria-pressed={among.includes(m.id)} onClick={() => toggle(m.id)}>
                {m.name}
              </button>
            ))}
          </div>
        </fieldset>
        {preview && (
          <p className="preview">
            That is <strong>{preview}</strong> each for {among.length === ids.length ? 'everyone' : joinNames(group.members.filter((m) => among.includes(m.id)).map((m) => m.name))}.
          </p>
        )}
        <label className="field">
          <span className="field-label">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-wide">
          Add expense
        </button>
      </form>
    </section>
  );
}

function Ledger({ group, onChange, notify }: Props) {
  const name = (id: string) => group.members.find((m) => m.id === id)?.name ?? 'Someone';
  const rows = group.expenses
    .map((e, i) => ({ e, i }))
    .sort((a, b) => b.e.date.localeCompare(a.e.date) || b.i - a.i)
    .map(({ e }) => e);
  const total = group.expenses.reduce((sum, e) => sum + e.amount, 0);

  function remove(id: string, what: string) {
    if (!window.confirm(`Delete "${what}"?`)) return;
    onChange((g) => ({ ...g, expenses: g.expenses.filter((e) => e.id !== id) }));
    notify(`Deleted ${what}`);
  }

  return (
    <section className="section">
      <h2>Expenses</h2>
      {rows.length === 0 ? (
        <p className="empty">No expenses yet. Add the first one above, like the bus tickets or the room.</p>
      ) : (
        <>
          <ul className="ledger">
            {rows.map((e) => (
              <li className="row" key={e.id}>
                <span className="row-date">{shortDate(e.date)}</span>
                <div>
                  <span className="row-what">{e.what}</span>
                  <span className="row-sub">
                    {name(e.paidBy)} paid for{' '}
                    {e.splitAmong.length === group.members.length ? 'everyone' : joinNames(e.splitAmong.map(name))}
                  </span>
                </div>
                <span className="amount">{formatRupees(e.amount)}</span>
                <button type="button" className="row-del" aria-label={`Delete ${e.what}`} onClick={() => remove(e.id, e.what)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="total-row">
            <span>Total spent</span>
            <span className="amount">{formatRupees(total)}</span>
          </p>
        </>
      )}
    </section>
  );
}

function Friends({ group, onChange, notify }: Props) {
  const [name, setName] = useState('');
  const [upi, setUpi] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editUpi, setEditUpi] = useState('');
  const used = new Set(group.expenses.flatMap((e) => [e.paidBy, ...e.splitAmong]));
  const editingMember = group.members.find((m) => m.id === editing);

  function add(ev: FormEvent) {
    ev.preventDefault();
    const clean = cleanText(name, LIMITS.memberName);
    const id = upi.trim();
    if (!clean) return setError('Write a name first.');
    if (group.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) return setError(`${clean} is already in this group.`);
    if (id && !isValidUpiId(id)) return setError('That UPI ID does not look right. It looks like name@bank, for example meena@okicici.');
    if (group.members.length >= LIMITS.members) return setError(`A group can have up to ${LIMITS.members} friends.`);
    onChange((g) => ({ ...g, members: [...g.members, { id: newId(), name: clean, upi: id }] }));
    setName('');
    setUpi('');
    setError('');
    notify(`Added ${clean}`);
  }

  function startEdit(id: string) {
    setEditing(editing === id ? null : id);
    setEditUpi(group.members.find((m) => m.id === id)?.upi ?? '');
    setError('');
  }

  function saveUpi(ev: FormEvent) {
    ev.preventDefault();
    const id = editUpi.trim();
    if (id && !isValidUpiId(id)) return setError('That UPI ID does not look right. It looks like name@bank.');
    onChange((g) => ({ ...g, members: g.members.map((m) => (m.id === editing ? { ...m, upi: id } : m)) }));
    notify(id ? `Saved UPI ID for ${editingMember?.name}` : `Removed UPI ID for ${editingMember?.name}`);
    setEditing(null);
    setError('');
  }

  function remove(id: string, who: string) {
    onChange((g) => ({ ...g, members: g.members.filter((m) => m.id !== id) }));
    notify(`Removed ${who}`);
  }

  return (
    <section className="section">
      <h2>Friends</h2>
      {group.members.length < 2 && (
        <p className="section-note">Add everyone who shares the costs, including yourself. The UPI ID is optional; it lets friends pay you in one tap.</p>
      )}
      {group.members.length > 0 && (
        <ul className="friends">
          {group.members.map((m) => (
            <li className="friend" key={m.id}>
              <button type="button" className="friend-name" onClick={() => startEdit(m.id)} aria-expanded={editing === m.id}>
                {m.name}
              </button>
              {m.upi && <span className="friend-upi">UPI</span>}
              {!used.has(m.id) && (
                <button type="button" className="friend-x" aria-label={`Remove ${m.name}`} onClick={() => remove(m.id, m.name)}>
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editingMember && (
        <form className="chit" onSubmit={saveUpi} noValidate>
          <label className="field">
            <span className="field-label">UPI ID for {editingMember.name}</span>
            <input value={editUpi} onChange={(e) => setEditUpi(e.target.value)} maxLength={LIMITS.upi} placeholder="name@bank" autoComplete="off" autoCapitalize="none" />
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="btn-row">
            <button type="submit" className="btn btn-primary">Save UPI ID</button>
            <button type="button" className="btn btn-quiet" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      {!editingMember && (
        <form className="chit" onSubmit={add} noValidate>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={LIMITS.memberName} placeholder="Meena" autoComplete="off" />
            </label>
            <label className="field">
              <span className="field-label">UPI ID (optional)</span>
              <input value={upi} onChange={(e) => setUpi(e.target.value)} maxLength={LIMITS.upi} placeholder="name@bank" autoComplete="off" autoCapitalize="none" />
            </label>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-wide">Add friend</button>
        </form>
      )}
    </section>
  );
}
