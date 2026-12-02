// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { useState, type FormEvent } from 'react';
import { formatRupees } from '../lib/money.ts';
import { sampleGroup } from '../lib/sample.ts';
import { useInstall } from '../pwa.ts';
import { newId, today } from '../lib/store.ts';
import { count } from '../lib/text.ts';
import type { Group } from '../lib/types.ts';
import { cleanText, LIMITS } from '../lib/validate.ts';

type Props = {
  groups: Group[];
  onOpen: (id: string) => void;
  onCreate: (group: Group) => void;
  onDelete: (group: Group) => void;
};

export function StartView({ groups, onOpen, onCreate, onDelete }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const install = useInstall();

  function create(ev: FormEvent) {
    ev.preventDefault();
    const clean = cleanText(name, LIMITS.groupName);
    if (!clean) {
      setError('Give the group a name, like "Goa trip" or "Mess bill, December".');
      return;
    }
    onCreate({ id: newId(), name: clean, members: [], expenses: [] });
  }

  return (
    <>
      {groups.length > 0 && (
        <section className="section">
          <h2>Your groups</h2>
          <ul className="groups">
            {groups.map((g) => (
              <li className="group-row" key={g.id}>
                <button type="button" className="group-open" onClick={() => onOpen(g.id)}>
                  <b>{g.name}</b>
                  <span>
                    {count(g.members.length, 'friend')}, {formatRupees(g.expenses.reduce((s, e) => s + e.amount, 0))} spent
                  </span>
                </button>
                <button type="button" className="row-del" aria-label={`Delete ${g.name}`} onClick={() => onDelete(g)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section">
        <h2>Start a new group</h2>
        <p className="section-note">One group for each trip, room or mess bill.</p>
        <form className="chit" onSubmit={create} noValidate>
          <label className="field">
            <span className="field-label">Group name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={LIMITS.groupName}
              placeholder="Goa trip"
              autoComplete="off"
            />
          </label>
          {error && <p className="field-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-wide">
            Create group
          </button>
        </form>
        {!groups.some((g) => g.id === 'sample-pondy') && (
          <button type="button" className="btn btn-quiet" onClick={() => onCreate(sampleGroup(today()))}>
            Or try it with a sample trip
          </button>
        )}
      </section>

      {install && (
        <section className="section">
          <h2>Keep it on your phone</h2>
          <p className="section-note">Install HostelSplit to open it from your home screen, even with no internet.</p>
          <button type="button" className="btn" onClick={install}>
            Install app
          </button>
        </section>
      )}
    </>
  );
}
