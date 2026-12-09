import React from "react";

const INK = "#1E293B";

export interface CupcakeProps {
  x: number;
  y: number;
  size: number;
  frame: number;
  sparkleActive: boolean;
}

/** Cupcake + floating sparkle effect. Sits at grid.goal. */
export const Cupcake: React.FC<CupcakeProps> = ({ x, y, size, frame, sparkleActive }) => {
  const s = size / 100;
  const bob = Math.sin(frame * 0.06) * 3 * s;

  const sparkles: React.ReactNode[] = [];
  if (sparkleActive) {
    for (let i = 0; i < 8; i++) {
      const phase = (frame * 0.05 + i * 0.8) % 3;
      const life = phase / 3; // 0..1
      const sx = Math.cos(i * 1.7) * 46 * s;
      const sy = -life * 90 * s - 20 * s;
      const scale = Math.max(0, 1 - life) * (0.6 + 0.4 * Math.sin(i));
      sparkles.push(
        <g key={i} transform={`translate(${sx} ${sy}) scale(${scale})`} opacity={1 - life}>
          <path
            d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z"
            fill={i % 2 === 0 ? "#F2B705" : "#E85D9B"}
          />
        </g>
      );
    }
  }

  return (
    <g transform={`translate(${x} ${y + bob})`}>
      {/* wrapper */}
      <path d={`M ${-30 * s} ${10 * s} L ${30 * s} ${10 * s} L ${22 * s} ${48 * s} L ${-22 * s} ${48 * s} Z`} fill="#F2B705" stroke={INK} strokeWidth={3 * s} strokeLinejoin="round" />
      {/* wrapper pleats */}
      {[-18, -6, 6, 18].map((px) => (
        <line key={px} x1={px * s} y1={12 * s} x2={px * s * 0.78} y2={46 * s} stroke={INK} strokeWidth={1.6 * s} opacity={0.5} />
      ))}
      {/* frosting */}
      <path d={`M ${-32 * s} ${10 * s} Q ${-34 * s} ${-14 * s} ${-16 * s} ${-16 * s} Q ${-8 * s} ${-30 * s} ${0} ${-18 * s} Q ${10 * s} ${-32 * s} ${18 * s} ${-14 * s} Q ${34 * s} ${-12 * s} ${32 * s} ${10 * s} Z`} fill="#E85D9B" stroke={INK} strokeWidth={3 * s} strokeLinejoin="round" />
      {/* cherry */}
      <circle cx={0} cy={-32 * s} r={9 * s} fill="#E8746F" stroke={INK} strokeWidth={3 * s} />
      <line x1={0} y1={-40 * s} x2={4 * s} y2={-50 * s} stroke={INK} strokeWidth={2.5 * s} strokeLinecap="round" />
      {/* sprinkles */}
      {[[-14, -2], [2, 2], [14, -4]].map(([px, py], i) => (
        <line key={i} x1={(px - 4) * s} y1={py * s} x2={(px + 4) * s} y2={py * s} stroke="#FFFFFF" strokeWidth={2.5 * s} strokeLinecap="round" />
      ))}
      {sparkles}
    </g>
  );
};
