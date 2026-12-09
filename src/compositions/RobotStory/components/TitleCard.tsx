import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface TitleCardProps {
  title: string;
  durationInFrames: number;
}

/** 2s kinetic typography title card: word-by-word mask reveal + soft glow. */
export const TitleCard: React.FC<TitleCardProps> = ({ title, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const words = title.split(/\s+/).filter(Boolean);
  const per = durationInFrames / (words.length + 1);

  const bg = interpolate(frame, [0, durationInFrames], [1, 1]);
  const out = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "0.3em",
        background: "radial-gradient(circle at 50% 45%, #FBF3E2 0%, #F2E6CE 60%, #EADFC4 100%)",
        opacity: out,
        padding: "0 160px",
        textAlign: "center",
      }}
    >
      {words.map((w, i) => {
        const local = frame - i * per;
        const s = spring({ frame: local, fps, config: { damping: 14, stiffness: 140, mass: 0.7 } });
        const clip = interpolate(local, [0, per * 0.9], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize: 104,
              fontWeight: 800,
              fontFamily: "Noto Sans Bengali, sans-serif",
              color: "#12325A",
              transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px) scale(${interpolate(s, [0, 1], [0.86, 1])})`,
              opacity: s,
              clipPath: `inset(0 ${100 - clip}% 0 0)`,
              textShadow: "0 6px 26px rgba(31,58,147,0.28)",
              WebkitTextStroke: "1px rgba(255,255,255,0.5)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
