import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

interface SceneItem {
  durationSec?: number;
  caption?: string;
  mood?: string;
}

interface StoryPayload {
  narration?: string;
  scenes?: SceneItem[];
}

const FALLBACK_STORY: StoryPayload = {
  narration: "বাবার সিক্রেট মিশন শুরু!",
  scenes: [
    { durationSec: 20, caption: "রুমকি ঘুমিয়ে পড়েছে, মুক্তোর সিক্রেট মিশন শুরু!", mood: "funny" },
    { durationSec: 20, caption: "১.৫ বছরের মেয়েকে শান্ত রাখতে গিয়ে মজার কাণ্ড!", mood: "cute" },
    { durationSec: 20, caption: "শেষে মেয়ে বাবার কাঁধে ঘুমিয়ে পড়ল—মিশন সফল!", mood: "warm" },
  ],
};

export const B6StoryVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [handle] = useState(() => delayRender("Loading story.json"));
  const [storyData, setStoryData] = useState<StoryPayload>(FALLBACK_STORY);

  useEffect(() => {
    let active = true;
    fetch(staticFile("story.json"))
      .then((res) => {
        if (!res.ok) {
          throw new Error("story.json not found");
        }
        return res.json();
      })
      .then((data: StoryPayload) => {
        if (active && data) {
          setStoryData(data);
        }
        continueRender(handle);
      })
      .catch(() => {
        if (active) {
          setStoryData(FALLBACK_STORY);
        }
        continueRender(handle);
      });

    return () => {
      active = false;
    };
  }, [handle]);

  const scenes: SceneItem[] =
    Array.isArray(storyData?.scenes) && storyData.scenes.length > 0
      ? storyData.scenes
      : FALLBACK_STORY.scenes!;

  const bounce = Math.sin(frame * 0.15) * 10;
  const tilt = Math.sin(frame * 0.08) * 3;
  const bgShift = interpolate(frame, [0, 1800], [0, -60]);

  let currentStartFrame = 0;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #fff7ed 0%, #fef3c7 50%, #fde68a 100%)",
        fontFamily: "'Noto Sans Bengali', sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Bangla narration audio */}
      <Audio src={staticFile("audio/narration.mp3")} />

      {/* Subtle comic motion lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.12,
          backgroundImage:
            "repeating-linear-gradient(90deg, #000 0px, #000 2px, transparent 2px, transparent 48px)",
          transform: `translateX(${bgShift}px)`,
        }}
      />

      {/* Top story banner */}
      <div
        style={{
          position: "absolute",
          top: 36,
          left: 48,
          right: 48,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#111827",
          color: "#ffffff",
          padding: "16px 28px",
          borderRadius: 18,
          border: "4px solid #000",
          boxShadow: "6px 6px 0px #000",
        }}
      >
        <span style={{ fontSize: 30, fontWeight: 700 }}>
          🎬 বাবার সিক্রেট মিশন (Mukto, Rumky &amp; Baby)
        </span>
        <span style={{ fontSize: 22, color: "#fbbf24" }}>
          B6 Meme Story • 1080p
        </span>
      </div>

      {/* Character stage: Mukto (glasses), Baby Girl (1.5y), Rumky */}
      <div
        style={{
          position: "absolute",
          top: 160,
          left: 48,
          right: 48,
          bottom: 240,
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
        }}
      >
        {/* Mukto (27yo dad with glasses) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateY(${bounce}px) rotate(${tilt}deg)`,
          }}
        >
          <div
            style={{
              width: 210,
              height: 210,
              borderRadius: "50%",
              backgroundColor: "#fde68a",
              border: "5px solid #111827",
              boxShadow: "8px 8px 0px #111827",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ display: "flex", gap: 10, marginTop: -10 }}>
              <div
                style={{
                  width: 56,
                  height: 40,
                  border: "4px solid #111827",
                  borderRadius: 8,
                  backgroundColor: "rgba(255,255,255,0.45)",
                }}
              />
              <div
                style={{
                  width: 56,
                  height: 40,
                  border: "4px solid #111827",
                  borderRadius: 8,
                  backgroundColor: "rgba(255,255,255,0.45)",
                }}
              />
            </div>
            <div style={{ fontSize: 34, marginTop: 12 }}>😅</div>
          </div>
          <div
            style={{
              marginTop: 18,
              backgroundColor: "#2563eb",
              color: "#fff",
              padding: "8px 22px",
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 700,
              border: "3px solid #111827",
            }}
          >
            মুক্তো (বাবা, ২৭)
          </div>
        </div>

        {/* Baby Girl (1.5 years old) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateY(${-bounce}px) rotate(${-tilt}deg)`,
          }}
        >
          <div
            style={{
              width: 165,
              height: 165,
              borderRadius: "50%",
              backgroundColor: "#fbcfe8",
              border: "5px solid #111827",
              boxShadow: "8px 8px 0px #111827",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 64 }}>👶</span>
          </div>
          <div
            style={{
              marginTop: 18,
              backgroundColor: "#ec4899",
              color: "#fff",
              padding: "8px 20px",
              borderRadius: 999,
              fontSize: 24,
              fontWeight: 700,
              border: "3px solid #111827",
            }}
          >
            ছোট্ট মেয়ে (১.৫ বছর)
          </div>
        </div>

        {/* Rumky (Wife) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateY(${bounce * 0.5}px)`,
          }}
        >
          <div
            style={{
              width: 200,
              height: 200,
              borderRadius: "50%",
              backgroundColor: "#fed7aa",
              border: "5px solid #111827",
              boxShadow: "8px 8px 0px #111827",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ fontSize: 74 }}>😴</span>
          </div>
          <div
            style={{
              marginTop: 18,
              backgroundColor: "#7c3aed",
              color: "#fff",
              padding: "8px 22px",
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 700,
              border: "3px solid #111827",
            }}
          >
            রুমকি
          </div>
        </div>
      </div>

      {/* Bangla subtitle box at bottom */}
      {scenes.map((scene, idx) => {
        const durFrames = Math.max(30, Math.round((scene.durationSec || 10) * fps));
        const from = currentStartFrame;
        currentStartFrame += durFrames;

        const captionText =
          scene.caption ||
          (typeof storyData?.narration === "string"
            ? storyData.narration.slice(0, 90)
            : "বাবার সিক্রেট মিশন শুরু!");

        return (
          <Sequence key={idx} from={from} durationInFrames={durFrames}>
            <div
              style={{
                position: "absolute",
                bottom: 42,
                left: 64,
                right: 64,
                backgroundColor: "rgba(17, 24, 39, 0.92)",
                color: "#ffffff",
                padding: "20px 32px",
                borderRadius: 16,
                border: "3px solid #fbbf24",
                textAlign: "center",
                fontSize: 32,
                fontWeight: 600,
                lineHeight: 1.4,
              }}
            >
              {captionText}
            </div>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
