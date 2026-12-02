// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { useEffect, useState } from 'react';
import { AboutView } from './components/AboutView.tsx';
import { BalancesView } from './components/BalancesView.tsx';
import { Cover } from './components/Cover.tsx';
import { ExpensesView } from './components/ExpensesView.tsx';
import { SettleView } from './components/SettleView.tsx';
import { StartView } from './components/StartView.tsx';
import { groupFromHash } from './lib/share.ts';
import { load, save, type Saved } from './lib/store.ts';
import { count } from './lib/text.ts';
import type { Group } from './lib/types.ts';

type View = 'expenses' | 'balances' | 'settle' | 'about';

const GROUP_TABS: { id: View; label: string }[] = [
  { id: 'expenses', label: 'Expenses' },
  { id: 'balances', label: 'Balances' },
  { id: 'settle', label: 'Settle up' },
  { id: 'about', label: 'About' },
];
const START_TABS: { id: View; label: string }[] = [
  { id: 'expenses', label: 'Groups' },
  { id: 'about', label: 'About' },
];

export function App() {
  const [data, setData] = useState<Saved>(load);
  const [view, setView] = useState<View>('expenses');
  const [toast, setToast] = useState('');
  const [incoming, setIncoming] = useState<Group | null>(null);

  // Effects must return nothing or a clean-up function. Use { } bodies: in new Chrome,
  // window.scrollTo() returns a Promise, and returning it from an effect crashes React.
  useEffect(() => {
    save(data);
  }, [data]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, data.activeId]);

  // A shared link looks like https://.../#g=<group>. Read it, then clean the address bar.
  useEffect(() => {
    const read = () => {
      if (!window.location.hash) return;
      const shared = groupFromHash(window.location.hash);
      history.replaceState(null, '', window.location.pathname);
      if (shared) setIncoming(shared);
      else setToast('That shared link is broken or incomplete. Ask your friend to send it again.');
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const group = data.groups.find((g) => g.id === data.activeId) ?? null;

  const updateGroup = (change: (g: Group) => Group) =>
    setData((d) => ({ ...d, groups: d.groups.map((g) => (g.id === d.activeId ? change(g) : g)) }));

  const addGroup = (g: Group) => {
    setData((d) => ({ groups: [...d.groups.filter((o) => o.id !== g.id), g], activeId: g.id }));
    setView('expenses');
  };

  const deleteGroup = (g: Group) => {
    if (!window.confirm(`Delete "${g.name}" and all its expenses from this phone?`)) return;
    setData((d) => ({ groups: d.groups.filter((o) => o.id !== g.id), activeId: null }));
    setToast(`Deleted ${g.name}`);
  };

  return (
    <div className="app">
      <Cover
        group={group}
        onAllGroups={() => {
          setData((d) => ({ ...d, activeId: null }));
          setView('expenses');
        }}
      />
      <main className="page">
        {incoming && (
          <div className="banner" role="region" aria-label="Shared group">
            <p>
              A friend shared <b>{incoming.name}</b> with you: {count(incoming.members.length, 'friend')},{' '}
              {count(incoming.expenses.length, 'expense')}.
            </p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const exists = data.groups.some((g) => g.id === incoming.id);
                  addGroup(incoming);
                  setIncoming(null);
                  setToast(exists ? `Updated ${incoming.name}` : `Saved ${incoming.name}`);
                }}
              >
                {data.groups.some((g) => g.id === incoming.id) ? 'Update my copy' : 'Save to my groups'}
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => setIncoming(null)}>
                Not now
              </button>
            </div>
          </div>
        )}
        {view === 'about' ? (
          <AboutView />
        ) : group ? (
          <>
            {view === 'expenses' && <ExpensesView group={group} onChange={updateGroup} notify={setToast} />}
            {view === 'balances' && <BalancesView group={group} />}
            {view === 'settle' && <SettleView group={group} notify={setToast} />}
          </>
        ) : (
          <StartView
            groups={data.groups}
            onOpen={(id) => {
              setData((d) => ({ ...d, activeId: id }));
              setView('expenses');
            }}
            onCreate={addGroup}
            onDelete={deleteGroup}
          />
        )}
      </main>
      <nav className="tabs" aria-label="Sections">
        {(group ? GROUP_TABS : START_TABS).map((t) => (
          <button key={t.id} type="button" className="tab" aria-current={view === t.id ? 'page' : undefined} onClick={() => setView(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>
      <div className="toast" role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
