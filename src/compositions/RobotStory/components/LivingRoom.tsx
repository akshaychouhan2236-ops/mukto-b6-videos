import React from "react";

const INK = "#1E293B";

export interface LivingRoomProps {
  isRaining: boolean;
  isGoldenHour: boolean;
  frame: number;
}

/** Minimal line-art Dhaka apartment living room: window, rain, sofa, cushions, lamp. */
export const LivingRoom: React.FC<LivingRoomProps> = ({ isRaining, isGoldenHour, frame }) => {
  const rainDrops: React.ReactNode[] = [];
  if (isRaining) {
    for (let i = 0; i < 40; i++) {
      const seed = i * 97;
      const baseX = 1180 + ((seed * 13) % 620);
      const speed = 6 + (seed % 7);
      const y = ((frame * speed + seed * 31) % 720) - 120;
      const len = 26 + (seed % 18);
      rainDrops.push(
        <line key={i} x1={baseX} y1={y} x2={baseX - 10} y2={y + len} stroke="#9DC5E0" strokeWidth={2.5} strokeLinecap="round" opacity={0.75} />
      );
    }
  }

  const sunbeamOpacity = isGoldenHour ? 0.16 + 0.05 * Math.sin(frame * 0.03) : 0;

  return (
    <g>
      {/* wall */}
      <rect x={0} y={0} width={1920} height={780} fill={isGoldenHour ? "#FBF3E2" : "#F2F5F8"} />

      {/* floor */}
      <rect x={0} y={780} width={1920} height={300} fill="#EDE4D6" />
      <line x1={0} y1={780} x2={1920} y2={780} stroke={INK} strokeWidth={3} />

      {/* window frame */}
      <rect x={1150} y={120} width={680} height={560} rx={14} fill="#E8F1F8" stroke={INK} strokeWidth={5} />
      <line x1={1490} y1={120} x2={1490} y2={680} stroke={INK} strokeWidth={4} />
      <line x1={1150} y1={400} x2={1830} y2={400} stroke={INK} strokeWidth={4} />
      {/* curtain */}
      <path d="M 1150 120 Q 1110 400 1150 680 L 1180 680 L 1180 120 Z" fill="#D8C9E8" stroke={INK} strokeWidth={3} />
      {/* rain outside */}
      {rainDrops}

      {/* warm sunbeams in scene 6 */}
      {isGoldenHour && (
        <g opacity={sunbeamOpacity}>
          <polygon points="1820,180 1180,900 1500,900" fill="#F2B705" />
          <polygon points="1820,180 1560,900 1780,900" fill="#F2C94C" />
        </g>
      )}

      {/* wall picture */}
      <rect x={180} y={180} width={210} height={150} rx={8} fill="#FDF6E3" stroke={INK} strokeWidth={4} />
      <circle cx={285} cy={255} r={38} fill="#F2B705" opacity={0.75} />

      {/* standing lamp */}
      <line x1={980} y1={780} x2={980} y2={470} stroke={INK} strokeWidth={5} />
      <path d="M 930 470 L 1030 470 L 1005 400 L 955 400 Z" fill="#FFF3C4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {isGoldenHour && <ellipse cx={980} cy={470} rx={70} ry={30} fill="#F2B705" opacity={0.25} />}

      {/* sofa — pushed back and to the right so characters stand clear in front */}
      <rect x={620} y={470} width={380} height={80} rx={16} fill="#C9B8D8" stroke={INK} strokeWidth={4} />
      <rect x={620} y={418} width={380} height={60} rx={14} fill="#D8C9E8" stroke={INK} strokeWidth={4} />
      <rect x={620} y={470} width={52} height={130} rx={12} fill="#C9B8D8" stroke={INK} strokeWidth={4} />
      <rect x={948} y={470} width={52} height={130} rx={12} fill="#C9B8D8" stroke={INK} strokeWidth={4} />
      <rect x={682} y={428} width={120} height={42} rx={10} fill="#B9A6CC" stroke={INK} strokeWidth={3} />
      <rect x={814} y={428} width={120} height={42} rx={10} fill="#B9A6CC" stroke={INK} strokeWidth={3} />

      {/* floor cushions (small, low, left side) */}
      <ellipse cx={150} cy={900} rx={66} ry={26} fill="#F2C9A0" stroke={INK} strokeWidth={3.5} />
      <ellipse cx={300} cy={925} rx={60} ry={24} fill="#A8D5D8" stroke={INK} strokeWidth={3.5} />

      {/* low tea table, right of the sofa */}
      <rect x={1050} y={700} width={180} height={15} rx={6} fill="#D8C9A8" stroke={INK} strokeWidth={3.5} />
      <line x1={1070} y1={715} x2={1070} y2={755} stroke={INK} strokeWidth={4} />
      <line x1={1210} y1={715} x2={1210} y2={755} stroke={INK} strokeWidth={4} />
      <ellipse cx={1140} cy={696} rx={20} ry={8} fill="#FFFFFF" stroke={INK} strokeWidth={3} />
    </g>
  );
};
