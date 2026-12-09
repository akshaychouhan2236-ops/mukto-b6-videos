import React from "react";
import { interpolate } from "remotion";
import type { RobotSimulation } from "../types";

const INK = "#1E293B";
const BODY = "#8FB8DE";
const DARK = "#5D8AB8";

export type RobotMood = "idle" | "move" | "turn" | "bump" | "shrug" | "dance";

export interface RobotProps {
  /** Centre pixel position. */
  x: number;
  y: number;
  size: number;
  frame: number;
  mood: RobotMood;
  /** Facing direction in degrees (0 = right, 90 = up, 180 = left, 270 = down). */
  facing: number;
  /** Shows a "ঠক!" badge briefly on bump. */
  showBang?: boolean;
}

/** Square cute robot with antenna, blinking eyes, and mood animations. */
export const Robot: React.FC<RobotProps> = ({ x, y, size, frame, mood, facing, showBang }) => {
  const s = size / 100; // design box is 100x100
  const blink = frame % 90 < 4;
  const antennaPulse = mood === "bump" ? 1 + 0.25 * Math.sin(frame * 0.5) : 1;

  // mood transforms
  const shrugLift = mood === "shrug" ? -10 : 0;
  const danceBounce = mood === "dance" ? Math.abs(Math.sin(frame * 0.22)) * 16 : 0;
  const bumpShake = mood === "bump" ? Math.sin(frame * 1.8) * 7 : 0;
  const moveLean = mood === "move" ? 3 : 0;

  return (
    <g transform={`translate(${x + bumpShake} ${y - danceBounce}) rotate(${mood === "move" ? moveLean : 0})`}>
      {/* antenna */}
      <line x1={0} y1={-46 * s} x2={0} y2={-70 * s} stroke={INK} strokeWidth={3.5 * s} strokeLinecap="round" />
      <circle cx={0} cy={-74 * s} r={7 * s * antennaPulse} fill={mood === "bump" ? "#E8746F" : "#F2B705"} stroke={INK} strokeWidth={3 * s} />

      {/* body */}
      <rect x={-46 * s} y={-46 * s} width={92 * s} height={80 * s} rx={16 * s} fill={BODY} stroke={INK} strokeWidth={4 * s} />
      {/* eyes */}
      {blink ? (
        <>
          <line x1={-24 * s} y1={-18 * s} x2={-10 * s} y2={-18 * s} stroke={INK} strokeWidth={3.5 * s} strokeLinecap="round" />
          <line x1={10 * s} y1={-18 * s} x2={24 * s} y2={-18 * s} stroke={INK} strokeWidth={3.5 * s} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-17 * s} cy={-18 * s} r={7 * s} fill="#FFFFFF" stroke={INK} strokeWidth={3 * s} />
          <circle cx={17 * s} cy={-18 * s} r={7 * s} fill="#FFFFFF" stroke={INK} strokeWidth={3 * s} />
          <circle cx={-17 * s + 2 * s} cy={-18 * s} r={3 * s} fill={INK} />
          <circle cx={17 * s + 2 * s} cy={-18 * s} r={3 * s} fill={INK} />
        </>
      )}
      {/* mood mouth */}
      {mood === "shrug" ? (
        <line x1={-10 * s} y1={8 * s} x2={10 * s} y2={8 * s} stroke={INK} strokeWidth={3 * s} strokeLinecap="round" />
      ) : mood === "bump" ? (
        <ellipse cx={0} cy={12 * s} rx={7 * s} ry={9 * s} fill={INK} />
      ) : (
        <path d={`M ${-12 * s} ${6 * s} Q 0 ${20 * s} ${12 * s} ${6 * s}`} stroke={INK} strokeWidth={3 * s} fill="none" strokeLinecap="round" />
      )}
      {/* chest panel */}
      <rect x={-18 * s} y={20 * s} width={36 * s} height={18 * s} rx={4 * s} fill={DARK} opacity={0.5} />
      {/* wheels */}
      <circle cx={-30 * s} cy={40 * s} r={9 * s} fill="#B9C4CE" stroke={INK} strokeWidth={3 * s} />
      <circle cx={30 * s} cy={40 * s} r={9 * s} fill="#B9C4CE" stroke={INK} strokeWidth={3 * s} />
      {/* shyness for shrug: arms up + question mark */}
      {shrugLift !== 0 && (
        <>
          <line x1={-46 * s} y1={-10 * s} x2={-64 * s} y2={-40 * s} stroke={INK} strokeWidth={3.5 * s} strokeLinecap="round" />
          <line x1={46 * s} y1={-10 * s} x2={64 * s} y2={-40 * s} stroke={INK} strokeWidth={3.5 * s} strokeLinecap="round" />
          <text x={62 * s} y={-50 * s} fontSize={34 * s} fill="#E85D9B" fontWeight="bold">?</text>
        </>
      )}
      {/* dance notes */}
      {mood === "dance" && (
        <>
          <text x={-72 * s} y={-56 * s} fontSize={30 * s} fill="#F2B705">♪</text>
          <text x={54 * s} y={-70 * s} fontSize={34 * s} fill="#0E9AA7">♫</text>
        </>
      )}
      {/* bump badge */}
      {showBang && (
        <g transform={`translate(${58 * s} ${-44 * s})`}>
          <rect x={-30 * s} y={-20 * s} width={60 * s} height={34 * s} rx={10 * s} fill="#E8746F" stroke={INK} strokeWidth={3 * s} />
          <text x={0} y={4 * s} fontSize={22 * s} fill="#FFFFFF" textAnchor="middle" fontWeight="bold">
            ঠক!
          </text>
        </g>
      )}
    </g>
  );
};

/** Convert a path simulation into a follow-cam position for the current frame. */
export function robotPositionAtStep(
  simulation: RobotSimulation,
  stepIndex: number,
  progressInsideStep: number,
  cellCentre: (g: [number, number]) => { x: number; y: number }
) {
  const clamped = Math.max(0, Math.min(stepIndex, simulation.steps.length - 1));
  const step = simulation.steps[clamped];
  const from = cellCentre(step.from as [number, number]);
  const to = cellCentre(step.to as [number, number]);
  const t = interpolate(progressInsideStep, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
}
