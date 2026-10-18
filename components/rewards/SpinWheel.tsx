"use client";

import { useEffect, useRef, useState } from "react";
import {
  SEGMENTS,
  SEGMENT_ANGLE,
} from "@/lib/engagement";

interface SpinWheelProps {
  /**
   * Parent runs the secure API spin and resolves with the
   * server-chosen winning segment index. The wheel then
   * animates to land exactly there.
   */
  onSpin: () => Promise<number>;
  /** Fired once the wheel has fully stopped. */
  onResult: () => void;
  disabled?: boolean;
  canSpin: boolean;
}

const SPIN_DURATION_MS = 4500;
const FULL_TURNS = 5;

function formatValue(value: number): string {
  return value >= 1
    ? `$${value.toFixed(0)}`
    : `$${value.toFixed(2)}`;
}

// -----------------------------------------
// Build the multi-colored pie from the
// shared SEGMENTS definition.
// -----------------------------------------

function buildConicGradient(): string {
  const stops = SEGMENTS.map((segment, i) => {
    const start = i * SEGMENT_ANGLE;
    const end = (i + 1) * SEGMENT_ANGLE;
    return `${segment.color} ${start}deg ${end}deg`;
  }).join(", ");

  return `conic-gradient(${stops})`;
}

export default function SpinWheel({
  onSpin,
  onResult,
  disabled,
  canSpin,
}: SpinWheelProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const gradient = buildConicGradient();
  const timeoutRef = useRef<ReturnType<
    typeof setTimeout> | null>(null);

  // Clear the pending settle timer on unmount.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const canInteract =
    !spinning && !disabled && canSpin;

  async function handleClick() {
    if (!canInteract) return;

    setSpinning(true);

    let winningIndex: number;

    try {
      winningIndex = await onSpin();
    } catch {
      setSpinning(false);
      return;
    }

    const desiredCenter =
      winningIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;

    const currentMod =
      ((rotation % 360) + 360) % 360;

    // Rotation (clockwise) that brings the winning
    // slice's center under the top pointer.
    const targetMod =
      ((360 - desiredCenter) % 360 + 360) % 360;

    const delta =
      ((targetMod - currentMod) + 360) % 360;

    // Small visual jitter, always within the slice.
    const jitter = Math.random() * (SEGMENT_ANGLE / 3) -
      SEGMENT_ANGLE / 6;

    const finalRotation =
      rotation + FULL_TURNS * 360 + delta + jitter;

    setRotation(finalRotation);

    timeoutRef.current = setTimeout(() => {
      setSpinning(false);
      onResult();
    }, SPIN_DURATION_MS);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-72 w-72 sm:h-80 sm:w-80">
        {/* Pointer (fixed, at the top) */}
        <div className="absolute left-1/2 top-[-6px] z-20 -translate-x-1/2">
          <div
            className="h-0 w-0 drop-shadow"
            style={{
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderTop: "22px solid #f59e0b",
            }}
          />
        </div>

        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-blue-600/30 to-amber-400/30 blur-xl" />

        {/* Wheel */}
        <div
          className="absolute inset-0 rounded-full border-[6px] border-slate-900 shadow-2xl"
          style={{
            background: gradient,
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`
              : "none",
          }}
        >
          {/* Segment labels */}
          {SEGMENTS.map((segment, i) => {
            const angle =
              i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;

            const isJackpot =
              segment.value >= 1;

            return (
              <div
                key={i}
                className="absolute left-1/2 top-1/2 origin-center"
                style={{
                  // Push the label out along the slice, then
                  // counter-rotate so the text stays upright.
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-116px) rotate(${-angle}deg)`,
                }}
              >
                <span
                  className={`whitespace-nowrap text-xs font-bold ${
                    isJackpot
                      ? "text-amber-200"
                      : "text-white/90"
                  }`}
                >
                  {isJackpot
                    ? "★ " + formatValue(segment.value)
                    : formatValue(segment.value)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Center hub = spin button */}
        <button
          type="button"
          onClick={handleClick}
          disabled={!canInteract}
          className={`absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-4 border-white text-center font-extrabold shadow-lg transition ${
            canInteract
              ? "bg-slate-900 text-white hover:scale-105 active:scale-95 cursor-pointer"
              : "bg-slate-400 text-slate-200 cursor-not-allowed"
          }`}
        >
          {spinning ? (
            <span className="text-sm tracking-wide">
              SPINNING
            </span>
          ) : canSpin ? (
            <>
              <span className="text-lg">SPIN</span>
              <span className="text-[10px] font-medium text-slate-300">
                free today
              </span>
            </>
          ) : (
            <span className="text-[11px] font-bold leading-tight">
              COME
              <br />
              BACK
              <br />
              TOMORROW
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
