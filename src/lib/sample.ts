// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import type { Group } from './types.ts';

/** A sample weekend trip, so a new user can see how the app works. The UPI IDs are not real. */
export function sampleGroup(today: string): Group {
  const all = ['arjun', 'meena', 'karthik', 'divya'];
  return {
    id: 'sample-pondy',
    name: 'Pondy beach weekend',
    members: [
      { id: 'arjun', name: 'Arjun', upi: 'arjun@example' },
      { id: 'meena', name: 'Meena', upi: 'meena@example' },
      { id: 'karthik', name: 'Karthik', upi: '' },
      { id: 'divya', name: 'Divya', upi: 'divya@example' },
    ],
    expenses: [
      { id: 's1', what: 'Bus tickets', amount: 124000, paidBy: 'arjun', splitAmong: all, date: today },
      { id: 's2', what: 'Beach shack lunch', amount: 96000, paidBy: 'meena', splitAmong: all, date: today },
      { id: 's3', what: 'Guest house, 2 nights', amount: 300000, paidBy: 'karthik', splitAmong: all, date: today },
      { id: 's4', what: 'Scooter rent', amount: 70000, paidBy: 'divya', splitAmong: ['arjun', 'divya'], date: today },
      { id: 's5', what: 'Ice cream on the Promenade', amount: 18000, paidBy: 'arjun', splitAmong: ['arjun', 'meena', 'divya'], date: today },
      { id: 's6', what: 'Dinner', amount: 145000, paidBy: 'meena', splitAmong: all, date: today },
    ],
  };
}
