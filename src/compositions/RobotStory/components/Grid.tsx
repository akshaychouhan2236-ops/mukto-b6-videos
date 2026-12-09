import React from "react";
import { interpolate } from "remotion";
import type { GridSpec, RobotSimulation } from "../types";

const INK = "#1E293B";

export interface GridProps {
  grid: GridSpec;
  /** Pixel area the grid occupies. */
  area: { x: number; y: number; width: number; height: number };
  /** Robot path playback (only the cells visited so far). */
  simulation?: RobotSimulation;
  activeStepIndex?: number;
  frame?: number;
  /** Show the taped cell indices (kid-friendly). */
  showLabels?: boolean;
}

/** A taped 5x3 floor grid. (0,0) is bottom-left, +y is UP. */
export const Grid: React.FC<GridProps> = ({ grid, area, simulation, activeStepIndex = -1, frame = 0, showLabels = true }) => {
  const { cols, rows } = grid;
  const cellW = area.width / cols;
  const cellH = area.height / rows;

  // grid coordinate -> pixel centre
  const cx = (gx: number) => area.x + gx * cellW + cellW / 2;
  const cy = (gy: number) => area.y + area.height - gy * cellH - cellH / 2;

  const cells: React.ReactNode[] = [];
  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      const x = area.x + gx * cellW;
      const y = area.y + area.height - (gy + 1) * cellH;
      cells.push(
        <g key={`c${gx}-${gy}`}>
          <rect
            x={x}
            y={y}
            width={cellW}
            height={cellH}
            fill={(gx + gy) % 2 === 0 ? "#FDFBF7" : "#F6F2EA"}
            stroke={INK}
            strokeWidth={3}
            strokeDasharray="10 7"
            rx={6}
          />
          {showLabels && (
            <text x={x + 12} y={y + 24} fontSize={18} fill="#B9B2A6" fontFamily="monospace">
              {gx},{gy}
            </text>
          )}
        </g>
      );
    }
  }

  // breadcrumb of visited cells
  const trail: React.ReactNode[] = [];
  if (simulation) {
    for (let i = 0; i < simulation.steps.length; i++) {
      const s = simulation.steps[i];
      if (i > activeStepIndex + 1) break;
      if (s.move !== "F" || s.bumped) continue;
      trail.push(
        <circle key={`t${i}`} cx={cx(s.to[0])} cy={cy(s.to[1])} r={7} fill="#0E9AA7" opacity={0.35} />
      );
    }
  }

  return (
    <g>
      {cells}
      {trail}
      {/* goal marker cell glow */}
      <rect
        x={area.x + grid.goal[0] * cellW + 4}
        y={area.y + area.height - (grid.goal[1] + 1) * cellH + 4}
        width={cellW - 8}
        height={cellH - 8}
        rx={8}
        fill="none"
        stroke="#F2B705"
        strokeWidth={4}
        strokeDasharray="4 6"
        opacity={0.55 + 0.25 * Math.sin(frame * 0.06)}
      />
    </g>
  );
};
