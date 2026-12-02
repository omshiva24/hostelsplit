// HostelSplit — © 2026 P Om Shiva. All rights reserved.

/** Money is always a whole number of paise (₹1 = 100 paise). Never a decimal. */
export type Paise = number;

export type Member = {
  id: string;
  name: string;
  /** UPI ID like name@bank, or '' when not given. */
  upi: string;
};

export type Expense = {
  id: string;
  what: string;
  amount: Paise;
  paidBy: string;
  /** Member ids sharing this expense equally, in member order. */
  splitAmong: string[];
  /** yyyy-mm-dd */
  date: string;
};

export type Group = {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[];
};

export type Payment = { from: string; to: string; amount: Paise };
