// HostelSplit — © 2026 P Om Shiva. All rights reserved.

/** UPI ID (VPA): something@handle, e.g. meena@okicici. Letters, digits, dot, dash, underscore before @. */
const VPA = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export function isValidUpiId(text: string): boolean {
  return VPA.test(text);
}
