// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { formatRupees } from '../lib/money.ts';
import { balances, settleUp } from '../lib/settle.ts';
import { shareLink, whatsappSummary } from '../lib/share.ts';
import { count } from '../lib/text.ts';
import type { Group } from '../lib/types.ts';
import { upiPayLink } from '../lib/upi.ts';

type Props = { group: Group; notify: (message: string) => void };

export function SettleView({ group, notify }: Props) {
  const payments = settleUp(
    balances(group),
    group.members.map((m) => m.id),
  );
  const member = (id: string) => group.members.find((m) => m.id === id)!;
  const link = shareLink(window.location.origin, group);
  const summary = whatsappSummary(group, payments, link);

  async function copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text);
      notify(done);
    } catch {
      notify('Could not copy. Long-press to select the text instead.');
    }
  }

  return (
    <section className="section">
      <h2>{payments.length === 0 ? 'Everyone is square' : `${count(payments.length, 'payment')} settle everything`}</h2>
      {payments.length === 0 ? (
        <p className="empty">
          {group.expenses.length === 0 ? 'Add some expenses, then come back here to settle up.' : 'Nobody owes anything. Enjoy the next trip.'}
        </p>
      ) : (
        <>
          <p className="section-note">
            {count(group.members.length, 'friend')}, never more than {group.members.length - 1} payments.
          </p>
          <ul className="pays">
            {payments.map((p) => {
              const from = member(p.from);
              const to = member(p.to);
              const payLink = to.upi ? upiPayLink({ upi: to.upi, name: to.name, amount: p.amount, note: `HostelSplit: ${group.name}` }) : null;
              return (
                <li className="pay" key={`${p.from}-${p.to}`}>
                  <p className="pay-line">
                    <span className="pay-who">
                      <b>{from.name}</b> pays <b>{to.name}</b>
                    </span>
                    <span className="pay-amt">{formatRupees(p.amount)}</span>
                  </p>
                  {payLink ? (
                    <div className="btn-row">
                      <a className="btn btn-primary" href={payLink}>
                        Pay {formatRupees(p.amount)} with UPI
                      </a>
                      <button type="button" className="btn" onClick={() => copy(to.upi, `Copied ${to.name}'s UPI ID`)}>
                        Copy UPI ID
                      </button>
                    </div>
                  ) : (
                    <p className="hint">Ask {to.name} for a UPI ID and add it under Friends to get a pay button here.</p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="note">
            The UPI button opens your UPI app with the amount filled in. Some apps limit payments started from a link; if that
            happens, copy the UPI ID and pay it directly.
          </p>
        </>
      )}
      {group.expenses.length > 0 && (
        <div className="section share">
          <h2>Share with the group</h2>
          <p className="section-note">The link carries the whole group, so friends see the same expenses. Nothing is uploaded anywhere.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href={`https://wa.me/?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
            <button type="button" className="btn" onClick={() => copy(link, 'Copied group link')}>
              Copy group link
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => copy(summary, 'Copied summary')}>
              Copy summary text
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
