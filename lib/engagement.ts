// ==========================================================
// OPINIX — Daily Spin & Streak game logic
// ==========================================================
// Pure, dependency-free helpers shared by the API routes and
// the frontend wheel so the reward pool and streak math live
// in exactly one place. The winning segment is ALWAYS chosen
// server-side — the client only renders the result.
// ==========================================================

export interface WheelSegment {
  /** Base cash value before the streak multiplier. */
  value: number;
  /** Relative odds. Higher = more likely to win. */
  weight: number;
  /** Fill color for this slice on the wheel. */
  color: string;
}

// -----------------------------------------
// Reward pool. Low-value slices are weighted
// heavily; the $1.00 jackpot is intentionally
// rare. Expected value before multiplier is
// roughly $0.15 per spin.
// -----------------------------------------

export const SEGMENTS: WheelSegment[] = [
  { value: 0.05, weight: 14, color: "#1e3a5f" },
  { value: 0.2, weight: 8, color: "#2563eb" },
  { value: 0.1, weight: 12, color: "#0f766e" },
  { value: 0.5, weight: 4, color: "#7c3aed" },
  { value: 0.05, weight: 14, color: "#1e3a5f" },
  { value: 0.15, weight: 9, color: "#0891b2" },
  { value: 0.1, weight: 12, color: "#0f766e" },
  { value: 0.25, weight: 6, color: "#2563eb" },
  { value: 0.05, weight: 14, color: "#1e3a5f" },
  { value: 0.3, weight: 5, color: "#0891b2" },
  { value: 0.15, weight: 9, color: "#0f766e" },
  { value: 1.0, weight: 2, color: "#f59e0b" },
];

export const SEGMENT_COUNT = SEGMENTS.length;
export const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;

// -----------------------------------------
// Weighted random pick of a segment index.
// -----------------------------------------

export function pickWeightedSegmentIndex(): number {
  const totalWeight = SEGMENTS.reduce(
    (sum, segment) => sum + segment.weight,
    0
  );

  let roll = Math.random() * totalWeight;

  for (let i = 0; i < SEGMENTS.length; i++) {
    roll -= SEGMENTS[i].weight;

    if (roll <= 0) {
      return i;
    }
  }

  return SEGMENTS.length - 1;
}

// -----------------------------------------
// Money helpers
// -----------------------------------------

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// -----------------------------------------
// Streak multiplier: every consecutive day
// boosts the reward by 10%, capped at 2x
// (an 11-day streak and beyond).
// -----------------------------------------

export const MAX_STREAK_MULTIPLIER = 2;

export function multiplierForStreak(streak: number): number {
  const bump = Math.max(streak - 1, 0);

  return round2(
    Math.min(1 + bump * 0.1, MAX_STREAK_MULTIPLIER)
  );
}

// -----------------------------------------
// UTC calendar-day helpers so the daily gate
// is deterministic regardless of timezone.
// -----------------------------------------

export function utcDayString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10); // YYYY-MM-DD
}

function dayNumber(day: string): number {
  // Whole days since the epoch for safe diffing.
  return Math.floor(new Date(`${day}T00:00:00Z`).getTime() / 86_400_000);
}

export function diffDaysUtc(
  newerDay: string,
  olderDay: string
): number {
  return dayNumber(newerDay) - dayNumber(olderDay);
}

// -----------------------------------------
// Compute the streak for a spin happening on
// `today`, given the stored streak and the
// last day the user spun.
//
//  • Spun yesterday   -> continue (+1)
//  • Spun today       -> blocked earlier
//  • Gap of 2+ days   -> reset to 1
//  • Never spun       -> start at 1
// -----------------------------------------

export function computeNewStreak(
  currentStreak: number,
  lastSpinDate: string | null,
  today: string
): number {
  if (!lastSpinDate) {
    return 1;
  }

  const gap = diffDaysUtc(today, lastSpinDate);

  if (gap <= 0) {
    // Same day — keep the existing streak.
    return Math.max(currentStreak, 1);
  }

  if (gap === 1) {
    return currentStreak + 1;
  }

  return 1;
}

// -----------------------------------------
// Milliseconds until the next UTC midnight,
// used for the "next spin in" countdown.
// -----------------------------------------

export function msUntilNextUtcDay(now: Date = new Date()): number {
  const next = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1
    )
  );

  return Math.max(next.getTime() - now.getTime(), 0);
}

// -----------------------------------------
// Final reward for a spin: base value scaled
// by the streak multiplier (min $0.01).
// -----------------------------------------

export function computeReward(
  baseValue: number,
  streak: number
): { base: number; multiplier: number; final: number } {
  const multiplier = multiplierForStreak(streak);

  const final = Math.max(round2(baseValue * multiplier), 0.01);

  return {
    base: round2(baseValue),
    multiplier,
    final,
  };
}
