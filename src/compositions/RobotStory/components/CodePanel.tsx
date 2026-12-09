import React from "react";
import { interpolate } from "remotion";

const BG = "#1E1E2E";
const HEADER = "#181825";
const KEYWORD = "#CBA6F7";
const FUNC = "#89B4FA";
const NUM = "#FAB387";
const PUNCT = "#9399B2";
const PLAIN = "#CDD6F4";
const ACTIVE_BG = "#313244";
const BUG_BG = "#45202B";
const FIX_BG = "#1E3A2B";

export interface CodePanelProps {
  visible: boolean;
  lines: string[];
  activeLineIndex: number | null;
  status: "idle" | "bug" | "fix" | "loop";
  bugLines?: number[];
  label?: string;
  /** 0..1 — how far the typewriter has progressed through the whole listing. */
  typeProgress: number;
  width: number;
  height: number;
  frame: number;
}

function tokenize(line: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const kw = /\b(repeat)\b/g;
  let m: RegExpExecArray | null;
  const marks: { s: number; e: number; cls: string }[] = [];
  while ((m = kw.exec(line))) marks.push({ s: m.index, e: m.index + m[0].length, cls: KEYWORD });
  const fn = /\b(forward|turn_left)\b/g;
  while ((m = fn.exec(line))) marks.push({ s: m.index, e: m.index + m[0].length, cls: FUNC });
  const num = /\b(\d+)\b/g;
  while ((m = num.exec(line))) marks.push({ s: m.index, e: m.index + m[0].length, cls: NUM });

  marks.sort((a, b) => a.s - b.s);
  let cursor = 0;
  for (const mk of marks) {
    if (mk.s < cursor) continue;
    if (mk.s > cursor) {
      const plain = line.slice(cursor, mk.s);
      out.push(<tspan key={`p${cursor}`} fill={/[():,]/.test(plain) ? PUNCT : PLAIN}>{plain}</tspan>);
    }
    out.push(<tspan key={`m${mk.s}`} fill={mk.cls}>{line.slice(mk.s, mk.e)}</tspan>);
    cursor = mk.e;
  }
  if (cursor < line.length) out.push(<tspan key={`p${cursor}`} fill={PLAIN}>{line.slice(cursor)}</tspan>);
  return out;
}

export const CodePanel: React.FC<CodePanelProps> = ({
  visible, lines, activeLineIndex, status, bugLines = [], label, typeProgress, width, height, frame,
}) => {
  if (!visible) return null;

  const totalChars = lines.reduce((a, l) => a + l.length, 0) || 1;
  let budget = Math.floor(typeProgress * totalChars);

  const statusColor = status === "bug" ? "#F38BA8" : status === "fix" ? "#A6E3A1" : "#89B4FA";
  const pill = status === "bug" ? "BUG" : status === "fix" ? "FIXED" : null;
  const flash = status === "bug" || status === "fix" ? 0.5 + 0.5 * Math.abs(Math.sin(frame * 0.25)) : 0;

  return (
    <g>
      <rect x={0} y={0} width={width} height={height} rx={14} fill={BG} />
      {/* header */}
      <rect x={0} y={0} width={width} height={54} rx={14} fill={HEADER} />
      <rect x={0} y={40} width={width} height={14} fill={HEADER} />
      <circle cx={30} cy={27} r={8} fill="#F38BA8" />
      <circle cx={56} cy={27} r={8} fill="#F9E2AF" />
      <circle cx={82} cy={27} r={8} fill="#A6E3A1" />
      <text x={120} y={34} fill="#9399B2" fontSize={20} fontFamily="monospace">robot.py</text>

      {pill && (
        <g transform={`translate(${width - 150} 12)`}>
          <rect x={0} y={0} width={110} height={30} rx={8} fill={statusColor} opacity={0.35 + 0.4 * flash} />
          <text x={55} y={21} fill={statusColor} fontSize={17} fontFamily="monospace" textAnchor="middle" fontWeight="bold">
            {pill}
          </text>
        </g>
      )}

      {/* code lines */}
      {lines.map((ln, i) => {
        const isActive = activeLineIndex === i;
        const isBug = bugLines.includes(i + 1);
        let fill = "transparent";
        if (isBug && status === "bug") fill = BUG_BG;
        else if (isActive) fill = ACTIVE_BG;

        const lineChars = ln.length;
        const shown = Math.max(0, Math.min(lineChars, budget));
        budget -= lineChars;
        const text = ln.slice(0, shown);
        const y = 96 + i * 44;

        return (
          <g key={i}>
            {fill !== "transparent" && (
              <rect x={12} y={y - 28} width={width - 24} height={38} rx={6} fill={fill} opacity={isBug ? 0.6 + 0.4 * flash : 1} />
            )}
            <text x={28} y={y} fill="#585B70" fontSize={19} fontFamily="monospace">{i + 1}</text>
            {isActive && <polygon points={`${width - 46},${y - 16} ${width - 46},${y + 2} ${width - 28},${y - 7}`} fill="#A6E3A1" />}
            <text x={70} y={y} fontSize={22} fontFamily="monospace" xmlSpace="preserve">{tokenize(text)}</text>
          </g>
        );
      })}

      {/* loop fold visual: a subtle bracket when status==='loop' */}
      {status === "loop" && (
        <path d={`M ${width - 40} 96 Q ${width - 18} ${96 + (lines.length * 44) / 2} ${width - 40} ${96 + lines.length * 44 - 44}`} stroke={KEYWORD} strokeWidth={3} fill="none" opacity={0.7} />
      )}
    </g>
  );
};
