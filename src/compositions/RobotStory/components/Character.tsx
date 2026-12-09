import React from "react";

/**
 * Minimal line-art SVG characters — shared roster, drawn identically everywhere.
 * Single-weight strokes, flat pastel fills, no gradients.
 */
export type CharacterName = "RUMKY" | "MEHEK" | "RUHI" | "RUSMY" | "NARRATOR";
export type Pose = "idle" | "talk" | "point" | "clap" | "jump" | "hug";

export interface CharacterProps {
  name: CharacterName;
  pose: Pose;
  isTalking: boolean;
  x: number;
  y: number;
  scale?: number;
  frame?: number;
}

const INK = "#1E293B";

// Exact, never-changing designs per the spec.
const LOOK = {
  RUMKY: { skin: "#F7DEC8", hair: "#2E282C", top: "#0E9AA7", bottom: "#0E9AA7", dupatta: "#FFFFFF", h: 300, braid: true },
  MEHEK: { skin: "#F7DEC8", hair: "#2E282C", top: "#F2B705", bottom: "#F2B705", dupatta: null, h: 150, pigtails: true },
  RUHI: { skin: "#F7DEC8", hair: "#2E282C", top: "#E85D9B", bottom: "#E85D9B", dupatta: null, h: 205, ponytail: true },
  RUSMY: { skin: "#F7DEC8", hair: "#2E282C", top: "#A78BFA", bottom: "#6B8FC7", dupatta: null, h: 260, shoulder: true, tablet: true },
  NARRATOR: { skin: "#F7DEC8", hair: "#2E282C", top: "#1F3A93", bottom: "#E8D8BA", dupatta: null, h: 300, beard: true },
} as const;

function Arm({ x, y, dir, up }: { x: number; y: number; dir: -1 | 1; up: boolean }) {
  const ex = x + dir * (up ? 34 : 26);
  const ey = y + (up ? -30 : 42);
  return <path d={`M ${x} ${y} L ${ex} ${ey}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
}

export const Character: React.FC<CharacterProps> = ({ name, pose, isTalking, x, y, scale = 1, frame = 0 }) => {
  const look = LOOK[name];
  if (name === "NARRATOR") return null; // off-screen voice

  const h = look.h * scale;
  const r = h * 0.16;
  const w = h * 0.5;
  // NOTE: inside <g transform="translate(x y)"> the origin IS (x, y),
  // so every coordinate below must be relative to it (feet at y=0).
  const headCy = -h + r;
  const shoulderY = -h + 2 * r + h * 0.05;

  // subtle idle bob so characters feel alive
  const bob = Math.sin((frame + x) * 0.05) * (h * 0.008);
  const jump = pose === "jump" ? -Math.abs(Math.sin(frame * 0.18)) * h * 0.08 : 0;
  const talkOpen = isTalking ? Math.abs(Math.sin(frame * 0.45)) : 0;
  const mouthH = 2 + talkOpen * (r * 0.22);

  const armUp = pose === "point" || pose === "clap" || pose === "hug";

  // proportions tuned to read as a person, not a box
  const shoulderW = w * 0.62;   // half width at the shoulders
  const hipW = w * 0.52;        // half width at the hips
  const neckY = -h + r * 2.15;  // top of the torso
  const hipY = -h * 0.36;       // torso bottom
  const legBot = 0;

  return (
    <g transform={`translate(${x} ${y + bob + jump})`}>
      {/* neck */}
      <rect x={-r * 0.28} y={headCy + r * 0.72} width={r * 0.56} height={neckY - (headCy + r * 0.72) + 4} fill={look.skin} stroke={INK} strokeWidth={2.5} />

      {/* torso — tapered shoulders */}
      <path
        d={`M ${-shoulderW} ${neckY + 6}
            Q ${-shoulderW * 1.05} ${hipY} ${-hipW} ${hipY}
            L ${hipW} ${hipY}
            Q ${shoulderW * 1.05} ${hipY} ${shoulderW} ${neckY + 6}
            Z`}
        fill={look.top}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />

      {/* arms: upper arm + forearm, clearly outside the torso */}
      {(() => {
        const arms = [];
        for (const side of [-1, 1] as const) {
          const sx = side * shoulderW;
          const sy = neckY + 14;
          const elbowX = side * (shoulderW + w * 0.22);
          const elbowY = sy + h * 0.2;
          const handX = armUp ? side * (shoulderW + w * 0.16) : side * (shoulderW + w * 0.24);
          const handY = armUp ? sy - h * 0.16 : elbowY + h * 0.2;
          arms.push(
            <path
              key={side}
              d={`M ${sx} ${sy} L ${elbowX} ${elbowY} L ${handX} ${handY}`}
              stroke={INK}
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.95}
            />
          );
          arms.push(<circle key={`h${side}`} cx={handX} cy={handY} r={5.5} fill={look.skin} stroke={INK} strokeWidth={2.5} />);
        }
        return arms;
      })()}

      {/* skirt / legs */}
      {name === "RUMKY" || name === "RUHI" || name === "MEHEK" ? (
        <path
          d={`M ${-hipW * 1.28} ${hipY - 6} L ${hipW * 1.28} ${hipY - 6} L ${hipW * 0.98} ${legBot} L ${-hipW * 0.98} ${legBot} Z`}
          fill={look.bottom}
          stroke={INK}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ) : (
        <>
          <path d={`M ${-hipW * 1.16} ${hipY - 4} L ${-hipW * 0.10} ${hipY - 4} L ${-hipW * 0.10} ${legBot} L ${-hipW * 1.16} ${legBot} Z`} fill={look.bottom} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${hipW * 0.10} ${hipY - 4} L ${hipW * 1.16} ${hipY - 4} L ${hipW * 1.16} ${legBot} L ${hipW * 0.10} ${legBot} Z`} fill={look.bottom} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </>
      )}

      {/* head */}
      <circle cx={0} cy={headCy} r={r} fill={look.skin} stroke={INK} strokeWidth={3} />
      {/* hair cap */}
      <path d={`M ${-r} ${headCy} A ${r} ${r} 0 0 1 ${r} ${headCy} Z`} fill={look.hair} />
      {/* hairstyles */}
      {"braid" in look && look.braid && (
        <path
          d={`M ${-r * 0.75} ${headCy + r * 0.25} Q ${-r * 1.15} ${headCy + r * 0.95} ${-r * 1.02} ${headCy + r * 1.45}`}
          stroke={look.hair}
          strokeWidth={r * 0.26}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {"pigtails" in look && look.pigtails && (
        <>
          <circle cx={-r * 0.85} cy={headCy - r * 0.7} r={r * 0.34} fill={look.hair} />
          <circle cx={r * 0.85} cy={headCy - r * 0.7} r={r * 0.34} fill={look.hair} />
        </>
      )}
      {"ponytail" in look && look.ponytail && (
        <circle cx={r * 1.1} cy={headCy - r * 0.25} r={r * 0.36} fill={look.hair} />
      )}
      {"shoulder" in look && look.shoulder && (
        <path d={`M ${-r * 1.05} ${headCy - r * 0.35} L ${-r * 1.05} ${headCy + r * 1.4} L ${r * 1.05} ${headCy + r * 1.4} L ${r * 1.05} ${headCy - r * 0.35} Z`} fill={look.hair} opacity={0.92} />
      )}
      {"beard" in look && look.beard && (
        <path d={`M ${-r * 0.9} ${headCy + r * 0.15} Q 0 ${headCy + r * 1.5} ${r * 0.9} ${headCy + r * 0.15}`} stroke={look.hair} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" />
      )}
      {/* face */}
      <circle cx={-r * 0.32} cy={headCy - r * 0.05} r={2.6 * scale} fill={INK} />
      <circle cx={r * 0.32} cy={headCy - r * 0.05} r={2.6 * scale} fill={INK} />
      <ellipse cx={0} cy={headCy + r * 0.45} rx={r * 0.22} ry={mouthH * scale} fill={INK} />
      {/* small white shoes for Mehek */}
      {name === "MEHEK" && (
        <>
          <ellipse cx={-w * 0.42} cy={-2 * scale} rx={9 * scale} ry={5 * scale} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
          <ellipse cx={w * 0.42} cy={-2 * scale} rx={9 * scale} ry={5 * scale} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
        </>
      )}
      {/* Rusmy's tablet */}
      {"tablet" in look && look.tablet && (
        <rect x={w * 1.02} y={-h * 0.5} width={h * 0.16} height={h * 0.2} rx={4} fill="#94A3B8" stroke={INK} strokeWidth={2.5} />
      )}
      {/* white dupatta hint for Rumky */}
      {name === "RUMKY" && (
        <path d={`M ${w * 0.35} ${-h * 0.72} L ${w * 0.6} ${-h * 0.35}`} stroke="#FFFFFF" strokeWidth={3.5} fill="none" />
      )}
    </g>
  );
};
