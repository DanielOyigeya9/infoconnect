//------------------------------------------------
// Single source of truth for withdrawal minimums.
//
// $5 standard. The very first cash-out only needs
// $3 — paying a new user quickly is the cheapest
// trust we can buy, and every later withdrawal
// still clears in our batched payout windows.
//------------------------------------------------

export const MIN_WITHDRAWAL = 5;

export const FIRST_WITHDRAWAL_MIN = 3;

export function money(value: number): string {
  return `$${value.toFixed(2)}`;
}
