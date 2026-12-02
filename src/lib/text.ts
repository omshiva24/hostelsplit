// HostelSplit — © 2026 P Om Shiva. All rights reserved.

/** ["Arjun", "Meena", "Divya"] -> "Arjun, Meena and Divya" */
export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** count(1, "friend") -> "1 friend"; count(4, "friend") -> "4 friends" */
export function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** "2026-12-01" -> "1 Dec" */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
