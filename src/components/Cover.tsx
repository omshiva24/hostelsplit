// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { formatRupees } from '../lib/money.ts';
import { count } from '../lib/text.ts';
import type { Group } from '../lib/types.ts';

type Props = { group: Group | null; onAllGroups: () => void };

/** The red notebook cover with the group's name written on its label. */
export function Cover({ group, onAllGroups }: Props) {
  const total = group ? group.expenses.reduce((sum, e) => sum + e.amount, 0) : 0;
  return (
    <header className="cover">
      <div className="cover-top">
        <p className="wordmark">HostelSplit</p>
        {group && (
          <button type="button" className="cover-btn" onClick={onAllGroups}>
            All groups
          </button>
        )}
      </div>
      <div className="plate">
        <h1 className="plate-title">{group ? group.name : 'Split it, settle it'}</h1>
        <p className="plate-sub">
          {group
            ? `${count(group.members.length, 'friend')}, ${count(group.expenses.length, 'expense')}, ${formatRupees(total)} spent`
            : 'Trip and mess expenses for hostel friends'}
        </p>
      </div>
    </header>
  );
}
