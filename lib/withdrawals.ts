//------------------------------------------------
// Single source of truth for withdrawal minimums.
//
// $5 standard. The very first cash-out only needs
// $3 — paying a new user quickly is the cheapest
// trust we can buy.
//
// Fast-payout tier: small cash-outs (<= $5) can be
// requested ANY time, even while the batched payout
// window is closed. Only larger withdrawals wait for
// the window. Tune FAST_PAYOUT_MAX to retune this.
//------------------------------------------------

export const MIN_WITHDRAWAL = 5;

export const FIRST_WITHDRAWAL_MIN = 3;

// Cash-outs up to this amount skip the payout window
// and are eligible for same-day processing.
export const FAST_PAYOUT_MAX = 5;

export function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function isFastPayout(amount: number): boolean {
  return (
    Number.isFinite(amount) &&
    amount > 0 &&
    amount <= FAST_PAYOUT_MAX
  );
}
