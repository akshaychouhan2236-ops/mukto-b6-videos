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
  bubble?: string;
  mood?: string;
}

interface StoryPayload {
  title?: string;
  narration?: string;
  scenes?: SceneItem[];
}

const FALLBACK_STORY: StoryPayload = {
  title: "বাবার সিক্রেট মিশন",
  narration:
    "দুপুরের মিষ্টি রোদে রুমকি ঘুমিয়ে পড়েছে। মুক্তো চশমা ঠিক করে নিঃশব্দে দেড় বছরের মেয়েকে সামলানোর সিক্রেট মিশন শুরু করল!",
  scenes: [
    {
      durationSec: 12,
      caption: "রুমকি ঘুমিয়ে পড়েছে—মুক্তোর চশমা ঠিক করে সিক্রেট মিশন শুরু!",
      bubble: "শশ... কেউ শব্দ করবে না!",
      mood: "stealth",
    },
    {
      durationSec: 14,
      caption: "চুপচাপ খেলনা দিতে গিয়ে চামচ পড়ে ঠং শব্দ আর খিলখিল হাসি!",
      bubble: "ওহ নো! ধরা পড়লাম নাকি?",
      mood: "chaos",
    },
    {
      durationSec: 14,
      caption: "ছোট্ট মেয়ে বাবার চশমা টেনে নিয়ে নিজের চোখে বসিয়ে দিল!",
      bubble: "বাবা, এখন আমি বস!",
      mood: "funny",
    },
    {
      durationSec: 20,
      caption: "শেষে মেয়ে বাবার কাঁধে ঘুমিয়ে পড়ল, আর রুমকি হাসিমুখে তাকিয়ে রইল।",
      bubble: "মিশন কমপ্লিটেড ❤️",
      mood: "wholesome",
    },
  ],
};

const MuktoCharacter: React.FC<{ mood: string; frame: number }> = ({ mood, frame }) => {
  const bob = Math.sin(frame * 0.14) * 7;
  const isChaos = mood === "chaos";
  const isWarm = mood === "wholesome";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${bob}px)`,
      }}
    >
      <svg width="260" height="330" viewBox="0 0 260 330">
        {/* Torso / Shirt */}
        <path
          d="M52 215 Q130 190 208 215 L224 320 L36 320 Z"
          fill={isWarm ? "#1d4ed8" : "#1e293b"}
          stroke="#0f172a"
          strokeWidth="5"
        />
        {/* Collar & T-shirt inner */}
        <path
          d="M95 206 L130 258 L165 206 Z"
          fill="#f8fafc"
          stroke="#0f172a"
          strokeWidth="4"
        />
        {/* Neck */}
        <rect
          x="108"
          y="172"
          width="44"
          height="42"
          rx="14"
          fill="#f2c49b"
          stroke="#0f172a"
          strokeWidth="4"
        />
        {/* Ears */}
        <ellipse cx="66" cy="128" rx="13" ry="20" fill="#e8b387" stroke="#0f172a" strokeWidth="4" />
        <ellipse cx="194" cy="128" rx="13" ry="20" fill="#e8b387" stroke="#0f172a" strokeWidth="4" />
        {/* Head */}
        <path
          d="M72 115 C72 62, 188 62, 188 115 C188 166, 162 186, 130 186 C98 186, 72 166, 72 115 Z"
          fill="#f5cba7"
          stroke="#0f172a"
          strokeWidth="5"
        />
        {/* Stylish Hair */}
        <path
          d="M68 112 C64 52, 135 34, 192 66 C198 82, 192 102, 185 108 C176 82, 152 72, 128 76 C104 80, 86 92, 76 116 Z"
          fill="#1e1b4b"
          stroke="#0f172a"
          strokeWidth="4"
        />
        {/* Eyebrows */}
        <path
          d={isChaos ? "M84 102 L116 94" : "M84 98 L116 102"}
          stroke="#1e1b4b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d={isChaos ? "M176 102 L144 94" : "M176 98 L144 102"}
          stroke="#1e1b4b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Eyes behind glasses */}
        <circle cx="101" cy="118" r="7" fill="#0f172a" />
        <circle cx="103" cy="115" r="2.5" fill="#ffffff" />
        <circle cx="159" cy="118" r="7" fill="#0f172a" />
        <circle cx="161" cy="115" r="2.5" fill="#ffffff" />
        {/* Glasses */}
        <rect
          x="78"
          y="104"
          width="46"
          height="30"
          rx="8"
          fill="rgba(224, 242, 254, 0.35)"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        <rect
          x="136"
          y="104"
          width="46"
          height="30"
          rx="8"
          fill="rgba(224, 242, 254, 0.35)"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        <line x1="124" y1="118" x2="136" y2="118" stroke="#0f172a" strokeWidth="4.5" />
        {/* Nose */}
        <path d="M130 118 L125 140 L135 142" fill="none" stroke="#b47b56" strokeWidth="4" strokeLinecap="round" />
        {/* Mouth / Expression */}
        {isChaos ? (
          <ellipse cx="130" cy="160" rx="14" ry="11" fill="#991b1b" stroke="#0f172a" strokeWidth="3.5" />
        ) : isWarm ? (
          <path d="M110 154 Q130 172 150 154" fill="none" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
        ) : (
          <path d="M112 157 Q130 166 148 154" fill="none" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
        )}
      </svg>
      <div
        style={{
          marginTop: 6,
          backgroundColor: "#1d4ed8",
          color: "#ffffff",
          padding: "7px 22px",
          borderRadius: 999,
          fontSize: 24,
          fontWeight: 700,
          border: "3px solid #0f172a",
          boxShadow: "4px 4px 0px #0f172a",
        }}
      >
        মুক্তো (২৭ • বাবা)
      </div>
    </div>
  );
};

const BabyGirlCharacter: React.FC<{ mood: string; frame: number }> = ({ mood, frame }) => {
  const wiggle = Math.sin(frame * 0.22) * 6;
  const isSleepy = mood === "wholesome";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${-wiggle * 0.7}px) rotate(${wiggle * 0.4}deg)`,
      }}
    >
      <svg width="210" height="270" viewBox="0 0 210 270">
        {/* Cute Romper */}
        <path
          d="M58 165 Q105 152 152 165 L164 255 L46 255 Z"
          fill="#f472b6"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        <circle cx="105" cy="205" r="14" fill="#fff1f2" stroke="#0f172a" strokeWidth="3" />
        {/* Twin cute hair puffs */}
        <circle cx="44" cy="78" r="22" fill="#27272a" stroke="#0f172a" strokeWidth="4" />
        <circle cx="166" cy="78" r="22" fill="#27272a" stroke="#0f172a" strokeWidth="4" />
        {/* Head */}
        <circle cx="105" cy="112" r="56" fill="#fde2cc" stroke="#0f172a" strokeWidth="4.5" />
        {/* Cute bangs */}
        <path
          d="M54 96 Q80 68 105 92 Q130 68 156 96 Q142 56 105 56 Q68 56 54 96 Z"
          fill="#27272a"
          stroke="#0f172a"
          strokeWidth="3.5"
        />
        {/* Rosy cheeks */}
        <ellipse cx="74" cy="124" rx="11" ry="7" fill="#fb7185" opacity="0.55" />
        <ellipse cx="136" cy="124" rx="11" ry="7" fill="#fb7185" opacity="0.55" />
        {/* Eyes */}
        {isSleepy ? (
          <>
            <path d="M76 112 Q86 120 96 112" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <path d="M114 112 Q124 120 134 112" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="86" cy="110" r="8" fill="#0f172a" />
            <circle cx="89" cy="107" r="3" fill="#ffffff" />
            <circle cx="124" cy="110" r="8" fill="#0f172a" />
            <circle cx="127" cy="107" r="3" fill="#ffffff" />
          </>
        )}
        {/* Cute smile */}
        <path d="M95 132 Q105 143 115 132" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div
        style={{
          marginTop: 6,
          backgroundColor: "#db2777",
          color: "#ffffff",
          padding: "6px 18px",
          borderRadius: 999,
          fontSize: 22,
          fontWeight: 700,
          border: "3px solid #0f172a",
          boxShadow: "4px 4px 0px #0f172a",
        }}
      >
        ছোট্ট মেয়ে (১.৫ বছর)
      </div>
    </div>
  );
};

const RumkyCharacter: React.FC<{ mood: string; frame: number }> = ({ mood, frame }) => {
  const breathe = Math.sin(frame * 0.08) * 4;
  const awakeAtEnd = mood === "wholesome";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${breathe}px)`,
      }}
    >
      <svg width="240" height="310" viewBox="0 0 240 310">
        {/* Flowing Hair Back */}
        <path
          d="M56 95 C44 165, 52 225, 68 250 L172 250 C188 225, 196 165, 184 95 Z"
          fill="#311042"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        {/* Outfit */}
        <path
          d="M54 205 Q120 185 186 205 L202 300 L38 300 Z"
          fill="#a855f7"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        {/* Head */}
        <path
          d="M68 112 C68 62, 172 62, 172 112 C172 162, 148 182, 120 182 C92 182, 68 162, 68 112 Z"
          fill="#f7d2b8"
          stroke="#0f172a"
          strokeWidth="4.5"
        />
        {/* Front hair */}
        <path
          d="M64 110 C64 52, 176 52, 176 110 C162 84, 138 78, 120 86 C100 78, 78 84, 64 110 Z"
          fill="#311042"
          stroke="#0f172a"
          strokeWidth="4"
        />
        {/* Small bindi */}
        <circle cx="120" cy="99" r="4.5" fill="#e11d48" />
        {/* Eyes */}
        {awakeAtEnd ? (
          <>
            <circle cx="96" cy="116" r="6.5" fill="#0f172a" />
            <circle cx="98" cy="113" r="2.2" fill="#ffffff" />
            <circle cx="144" cy="116" r="6.5" fill="#0f172a" />
            <circle cx="146" cy="113" r="2.2" fill="#ffffff" />
          </>
        ) : (
          <>
            <path d="M84 116 Q96 124 108 116" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
            <path d="M132 116 Q144 124 156 116" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
        {/* Gentle smile */}
        <path d="M105 145 Q120 156 135 145" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div
        style={{
          marginTop: 6,
          backgroundColor: "#7e22ce",
          color: "#ffffff",
          padding: "7px 22px",
          borderRadius: 999,
          fontSize: 24,
          fontWeight: 700,
          border: "3px solid #0f172a",
          boxShadow: "4px 4px 0px #0f172a",
        }}
      >
        রুমকি
      </div>
    </div>
  );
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
        if (!res.ok) throw new Error("story.json missing");
        return res.json();
      })
      .then((data: StoryPayload) => {
        if (active && data) setStoryData(data);
        continueRender(handle);
      })
      .catch(() => {
        if (active) setStoryData(FALLBACK_STORY);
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

  const panX = interpolate(frame, [0, 1800], [0, -40]);

  let elapsedFrames = 0;
  const timedScenes = scenes.map((sc) => {
    const dur = Math.max(30, Math.round((sc.durationSec || 15) * fps));
    const start = elapsedFrames;
    elapsedFrames += dur;
    return { ...sc, start, dur };
  });

  const activeScene =
    timedScenes.find((s) => frame >= s.start && frame < s.start + s.dur) ||
    timedScenes[timedScenes.length - 1];

  const currentMood = activeScene?.mood || "funny";

  return (
    <AbsoluteFill
      style={{
        background:
          currentMood === "wholesome"
            ? "linear-gradient(135deg, #fff1f2 0%, #fef3c7 55%, #fce7f3 100%)"
            : "linear-gradient(135deg, #eff6ff 0%, #fef9c3 55%, #ffedd5 100%)",
        fontFamily: "'Noto Sans Bengali', 'Noto Sans', sans-serif",
        overflow: "hidden",
      }}
    >
      <Audio src={staticFile("audio/narration.mp3")} />

      {/* Warm afternoon room background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.16,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #f59e0b 0%, transparent 35%), repeating-linear-gradient(90deg, #0f172a 0px, #0f172a 2px, transparent 2px, transparent 64px)",
          transform: `translateX(${panX}px)`,
        }}
      />

      {/* Top Header */}
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "14px 28px",
          borderRadius: 18,
          border: "3px solid #f59e0b",
          boxShadow: "6px 6px 0px rgba(15,23,42,0.25)",
        }}
      >
        <span style={{ fontSize: 30, fontWeight: 700 }}>
          🎬 {storyData?.title || "বাবার সিক্রেট মিশন"}
        </span>
        <span style={{ fontSize: 22, color: "#fbbf24", fontWeight: 600 }}>
          Mukto • Rumky • Baby
        </span>
      </div>

      {/* Speech / Thought Bubble */}
      {activeScene?.bubble && (
        <div
          style={{
            position: "absolute",
            top: 118,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#ffffff",
            color: "#0f172a",
            padding: "12px 28px",
            borderRadius: 24,
            border: "3.5px solid #0f172a",
            boxShadow: "5px 5px 0px #0f172a",
            fontSize: 26,
            fontWeight: 700,
            zIndex: 10,
          }}
        >
          💬 {activeScene.bubble}
        </div>
      )}

      {/* Characters Stage */}
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 40,
          right: 40,
          bottom: 195,
          display: "flex",
          justifyContent: "space-evenly",
          alignItems: "flex-end",
        }}
      >
        <MuktoCharacter mood={currentMood} frame={frame} />
        <BabyGirlCharacter mood={currentMood} frame={frame} />
        <RumkyCharacter mood={currentMood} frame={frame} />
      </div>

      {/* Bottom Bangla Subtitles */}
      {timedScenes.map((scene, idx) => (
        <Sequence key={idx} from={scene.start} durationInFrames={scene.dur}>
          <div
            style={{
              position: "absolute",
              bottom: 36,
              left: 56,
              right: 56,
              backgroundColor: "rgba(15, 23, 42, 0.94)",
              color: "#ffffff",
              padding: "18px 30px",
              borderRadius: 16,
              border: "3px solid #fbbf24",
              textAlign: "center",
              fontSize: 30,
              fontWeight: 600,
              lineHeight: 1.4,
            }}
          >
            {scene.caption || FALLBACK_STORY.scenes![0].caption}
          </div>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
