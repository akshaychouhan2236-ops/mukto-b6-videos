import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { TimelineLine } from "../types";

export interface CaptionsProps {
  line: TimelineLine | null;
  frame: number;
}

/** Karaoke word-by-word Bangla caption card with coloured strip + speaker tag. */
export const Captions: React.FC<CaptionsProps> = ({ line, frame }) => {
  const { fps } = useVideoConfig();
  if (!line) return null;

  const start = line.startFrame;
  const end = line.endFrame;
  if (frame < start - 2 || frame > end + 1) return null;

  const pop = spring({ frame: frame - start, fps, config: { damping: 12, stiffness: 180, mass: 0.6 } });
  const out = interpolate(frame, [end - 10, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = interpolate(pop, [0, 1], [0.92, 1]);
  const opacity = Math.min(pop, out);

  // karaoke: distribute highlight timing by word character count
  const words = line.text.split(/\s+/).filter(Boolean);
  const totalChars = words.reduce((a, w) => a + w.length, 0) || 1;
  const span = Math.max(1, end - start);
  let acc = 0;
  const progress = (frame - start) / span;

  const rendered = words.map((w, i) => {
    const startFrac = acc / totalChars;
    acc += w.length;
    const endFrac = acc / totalChars;
    const lit = progress >= endFrac ? 1 : progress <= startFrac ? 0 : (progress - startFrac) / (endFrac - startFrac);
    return (
      <span key={i} style={{ color: "transparent", position: "relative", marginRight: "0.28em" }}>
        <span style={{ color: "#FFFFFF", opacity: 0.55 }}>{w}</span>
        <span style={{ position: "absolute", left: 0, top: 0, width: `${lit * 100}%`, overflow: "hidden", whiteSpace: "nowrap", color: "#FFFFFF" }}>
          {w}
        </span>
      </span>
    );
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 56,
        transform: `scale(${scale})`,
        opacity,
        display: "flex",
        alignItems: "flex-start",
        gap: 18,
      }}
    >
      {/* coloured strip */}
      <div style={{ width: 12, alignSelf: "stretch", background: line.color, borderRadius: 6, minHeight: 84 }} />
      <div style={{ flex: 1 }}>
        {/* speaker tag */}
        <div
          style={{
            color: line.color,
            fontSize: 34,
            fontWeight: 700,
            marginBottom: 4,
            WebkitTextStroke: "1px rgba(0,0,0,0.55)",
            fontFamily: "Noto Sans Bengali, sans-serif",
          }}
        >
          {line.tag}
        </div>
        {/* caption card */}
        <div
          style={{
            background: "rgba(17,17,20,0.86)",
            border: "3px solid #B6F400",
            borderRadius: 18,
            padding: "16px 28px",
            fontSize: 52,
            lineHeight: 1.35,
            fontFamily: "Noto Sans Bengali, sans-serif",
            fontWeight: 600,
            letterSpacing: "0.01em",
            textShadow: "0 2px 6px rgba(0,0,0,0.7)",
          }}
        >
          {rendered}
        </div>
      </div>
    </div>
  );
};
