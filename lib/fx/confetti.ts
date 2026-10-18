import confetti from "canvas-confetti";

const MONEY_COLORS = [
  "#16a34a",
  "#22c55e",
  "#4ade80",
  "#86efac",
  "#facc15",
  "#fde68a",
];

// -----------------------------------------
// Celebration burst shown when a user's
// wallet gets credited. Money should feel
// like money.
// -----------------------------------------

export function celebrateReward() {
  let dollarShape: confetti.Shape | undefined;

  try {
    dollarShape = confetti.shapeFromText({
      text: "$",
      scalar: 2,
    });
  } catch {
    // Older browsers can fail text rasterization;
    // fall back to default shapes.
    dollarShape = undefined;
  }

  const shapes: confetti.Shape[] = dollarShape
    ? ["circle", "square", dollarShape]
    : ["circle", "square"];

  const defaults = {
    spread: 70,
    ticks: 200,
    gravity: 0.9,
    decay: 0.94,
    startVelocity: 30,
    colors: MONEY_COLORS,
    shapes,
  };

  // Center pop
  confetti({
    ...defaults,
    particleCount: 60,
    origin: { x: 0.5, y: 0.55 },
    scalar: 1.2,
  });

  // Left cannon
  confetti({
    ...defaults,
    particleCount: 40,
    angle: 60,
    origin: { x: 0, y: 0.7 },
  });

  // Right cannon
  confetti({
    ...defaults,
    particleCount: 40,
    angle: 120,
    origin: { x: 1, y: 0.7 },
  });

  // Slow money rain on top
  confetti({
    ...defaults,
    particleCount: 50,
    spread: 120,
    startVelocity: 0,
    ticks: 300,
    gravity: 0.35,
    scalar: 1.5,
    origin: { x: 0.5, y: 0 },
  });
}

// -----------------------------------------
// Smaller sparkle for secondary moments
// (milestones, claims, level ups).
// -----------------------------------------

export function softCelebrate() {
  confetti({
    particleCount: 35,
    spread: 55,
    startVelocity: 18,
    gravity: 0.8,
    ticks: 160,
    colors: MONEY_COLORS,
    origin: { x: 0.5, y: 0.6 },
    scalar: 0.9,
  });
}
