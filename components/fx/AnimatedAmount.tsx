"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedAmountProps {
  value: number;
  prefix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

// -----------------------------------------
// Count-up money display. When the balance
// grows it ticks upward with a green flash,
// so every credit is visibly felt.
// -----------------------------------------

export default function AnimatedAmount({
  value,
  prefix = "$",
  decimals = 2,
  duration = 900,
  className,
}: AnimatedAmountProps) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState<"up" | "down" | null>(
    null
  );

  const previousRef = useRef(value);
  const frameRef = useRef<number | null>(null);
  const flashTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  useEffect(() => {
    const from = previousRef.current;
    const to = value;

    if (from === to) return;

    setFlash(to > from ? "up" : "down");

    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min(
        (now - start) / duration,
        1
      );

      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);

      setDisplay(from + (to - from) * eased);

      if (progress < 1) {
        frameRef.current =
          requestAnimationFrame(tick);
      } else {
        previousRef.current = to;

        flashTimeoutRef.current = setTimeout(
          () => setFlash(null),
          1200
        );
      }
    }

    frameRef.current =
      requestAnimationFrame(tick);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }

      previousRef.current = to;
    };
  }, [value, duration]);

  useEffect(() => {
    return () => {
      if (flashTimeoutRef.current) {
        clearTimeout(flashTimeoutRef.current);
      }
    };
  }, []);

  return (
    <span
      className={`inline-block tabular-nums transition-all duration-500 ${
        flash === "up"
          ? "scale-105 text-green-500"
          : flash === "down"
            ? "text-orange-500"
            : ""
      } ${className ?? ""}`}
      style={{ transformOrigin: "left center" }}
    >
      {prefix}
      {display.toFixed(decimals)}
    </span>
  );
}
