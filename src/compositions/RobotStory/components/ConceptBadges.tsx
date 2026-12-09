import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export type BadgeIcon = "stairs" | "bug" | "loop";

export interface BadgeSpec {
  label: string;
  icon: BadgeIcon;
  /** Frame the badge should appear at. */
  atFrame: number;
}

export interface ConceptBadgesProps {
  badges: BadgeSpec[];
  /** When true, render all three together as the 1-2-3 recap. */
  recap: boolean;
  recapFrame?: number;
}

const BN_NUM = ["১", "২", "৩"];

function Icon({ icon, color }: { icon: BadgeIcon; color: string }) {
  const s = 1;
  if (icon === "stairs") {
    return (
      <g stroke={color} strokeWidth={4 * s} fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d="M -18 16 L -6 16 L -6 6 L 6 6 L 6 -4 L 18 -4 L 18 -16" />
      </g>
    );
  }
  if (icon === "bug") {
    return (
      <g stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round">
        <ellipse cx={0} cy={2} rx={12} ry={15} fill={color} opacity={0.18} />
        <ellipse cx={0} cy={2} rx={12} ry={15} />
        <line x1={-12} y1={-4} x2={-20} y2={-10} />
        <line x1={12} y1={-4} x2={20} y2={-10} />
        <line x1={-12} y1={8} x2={-20} y2={14} />
        <line x1={12} y1={8} x2={20} y2={14} />
        <line x1={-6} y1={-12} x2={-9} y2={-19} />
        <line x1={6} y1={-12} x2={9} y2={-19} />
      </g>
    );
  }
  // loop
  return (
    <g stroke={color} strokeWidth={4} fill="none" strokeLinecap="round">
      <path d="M -14 4 A 15 15 0 1 1 2 -14" />
      <polygon points="4,-20 12,-12 2,-9" fill={color} stroke="none" />
    </g>
  );
}

const COLOR: Record<BadgeIcon, string> = { stairs: "#0E9AA7", bug: "#E8746F", loop: "#7B4FBF" };

/** Concept badges: "ধাপে ধাপে", "ডিবাগ", "লুপ" — and the 1-2-3 recap. */
export const ConceptBadges: React.FC<ConceptBadgesProps> = ({ badges, recap, recapFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (recap) {
    const spacing = 300;
    const startX = 960 - spacing;
    return (
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {badges.slice(0, 3).map((b, i) => {
          const local = frame - recapFrame - i * 14;
          const s = spring({ frame: local, fps, config: { damping: 11, stiffness: 170 } });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: startX + i * spacing - 130,
                top: 150,
                width: 260,
                height: 200,
                borderRadius: 22,
                background: "#FFFFFF",
                border: `4px solid ${COLOR[b.icon]}`,
                boxShadow: "0 14px 30px rgba(0,0,0,0.16)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transform: `translateY(${(1 - s) * 60}px) scale(${0.8 + s * 0.2})`,
                opacity: s,
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 800, color: COLOR[b.icon], fontFamily: "Noto Sans Bengali, sans-serif" }}>
                {BN_NUM[i]}
              </div>
              <svg width={52} height={52} viewBox="-26 -26 52 52">
                <Icon icon={b.icon} color={COLOR[b.icon]} />
              </svg>
              <div style={{ fontSize: 30, fontWeight: 700, color: "#1E293B", fontFamily: "Noto Sans Bengali, sans-serif" }}>
                {b.label}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {badges.map((b, i) => {
        const local = frame - b.atFrame;
        if (local < 0) return null;
        const s = spring({ frame: local, fps, config: { damping: 12, stiffness: 180 } });
        const fade = local > 100 ? Math.max(0, 1 - (local - 100) / 30) : 1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 90,
              top: 120 + i * 96,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 26px",
              borderRadius: 999,
              background: "#FFFFFF",
              border: `4px solid ${COLOR[b.icon]}`,
              boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
              transform: `translateX(${(1 - s) * -60}px) scale(${0.85 + s * 0.15})`,
              opacity: s * fade,
            }}
          >
            <svg width={44} height={44} viewBox="-26 -26 52 52">
              <Icon icon={b.icon} color={COLOR[b.icon]} />
            </svg>
            <span style={{ fontSize: 34, fontWeight: 700, color: "#1E293B", fontFamily: "Noto Sans Bengali, sans-serif" }}>
              {b.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
