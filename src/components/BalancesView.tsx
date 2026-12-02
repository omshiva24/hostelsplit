// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { formatRupees } from '../lib/money.ts';
import { balances, totals } from '../lib/settle.ts';
import type { Group } from '../lib/types.ts';

export function BalancesView({ group }: { group: Group }) {
  const t = totals(group);
  const bal = balances(group);
  const biggest = Math.max(1, ...Object.values(bal).map(Math.abs));
  const check = Object.values(bal).reduce((s, v) => s + v, 0);

  if (group.expenses.length === 0) {
    return (
      <section className="section">
        <h2>Balances</h2>
        <p className="empty">Nothing to balance yet. Add an expense first.</p>
      </section>
    );
  }

  return (
    <section className="section">
      <h2>Balances</h2>
      <p className="section-note">What each person paid, minus their fair share.</p>
      <ul className="ledger">
        {group.members.map((m) => {
          const net = bal[m.id];
          const width = `${(Math.abs(net) / biggest) * 50}%`;
          return (
            <li className="bal-row" key={m.id}>
              <span className="bal-name">{m.name}</span>
              <span className="bal-detail">
                paid {formatRupees(t[m.id].paid)}, share {formatRupees(t[m.id].share)}
              </span>
              {net > 0 && (
                <span className="bal-net gets">
                  <small>gets back</small>
                  {formatRupees(net)}
                </span>
              )}
              {net < 0 && (
                <span className="bal-net owes">
                  <small>owes</small>
                  {formatRupees(-net)}
                </span>
              )}
              {net === 0 && <span className="bal-net square">all square</span>}
              <div className="bar" aria-hidden="true">
                {net !== 0 && <span className={net > 0 ? 'gets-bar' : 'owes-bar'} style={{ width }} />}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="check">Check: all balances add up to {formatRupees(check)}, so nothing is lost or made up.</p>
    </section>
  );
}
