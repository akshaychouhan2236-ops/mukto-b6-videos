import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface SceneItem {
  id: number;
  acting_beat:
    | "search_glasses"
    | "toy_steal"
    | "dramatic_shock"
    | "rumky_points"
    | "peekaboo_play"
    | "family_hug"
    | string;
  prop?: string;
  emotion: string;
  narration_bn: string;
  subtitle_bn: string;
  audio_file?: string;
  duration_sec?: number;
  duration_frames?: number;
}

export interface StoryData {
  title: string;
  style?: string;
  fps: number;
  total_frames: number;
  scenes: SceneItem[];
}

export interface B6StoryVideoProps {
  story: StoryData;
}

const INK = "#141414";
const PAPER = "#FAFAF7";
const ACCENT_RED = "#E53935";
const ACCENT_BLUE = "#1E88E5";
const ACCENT_GOLD = "#F59E0B";

interface StickCharacterProps {
  role: "mukto" | "rumky" | "baby";
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  pose:
    | "search"
    | "shock"
    | "point"
    | "laugh"
    | "peek"
    | "run"
    | "hug"
    | "idle";
  glassesOnHead?: boolean;
  frame: number;
}

const StickCharacter: React.FC<StickCharacterProps> = ({
  role,
  x,
  y,
  scale = 1,
  facing = 1,
  pose,
  glassesOnHead = false,
  frame,
}) => {
  const isMukto = role === "mukto";
  const isRumky = role === "rumky";
  const isBaby = role === "baby";

  const headR = isBaby ? 38 : 46;
  const bodyLen = isBaby ? 58 : 115;
  const legLen = isBaby ? 46 : 95;
  const armLen = isBaby ? 44 : 82;

  // Pose-driven motion
  const bob =
    pose === "run"
      ? -Math.abs(Math.sin(frame * 0.42)) * 16
      : pose === "shock"
      ? -Math.abs(Math.sin(frame * 0.35)) * 28
      : pose === "peek"
      ? -Math.abs(Math.sin(frame * 0.22)) * 14
      : Math.sin(frame * 0.12) * 4;

  const torsoLean =
    pose === "search"
      ? 14 + Math.sin(frame * 0.18) * 6
      : pose === "shock"
      ? -12
      : pose === "run"
      ? 12
      : pose === "hug"
      ? 8
      : 0;

  const leftLegRot =
    pose === "run"
      ? Math.sin(frame * 0.42) * 38
      : pose === "shock"
      ? -22
      : 10;
  const rightLegRot =
    pose === "run"
      ? -Math.sin(frame * 0.42) * 38
      : pose === "shock"
      ? 22
      : -10;

  const leftArmRot =
    pose === "search"
      ? -45 + Math.sin(frame * 0.3) * 30
      : pose === "shock"
      ? -145 + Math.sin(frame * 0.5) * 12
      : pose === "point"
      ? -85 + Math.sin(frame * 0.2) * 6
      : pose === "hug"
      ? -65
      : pose === "run"
      ? -Math.sin(frame * 0.42) * 45
      : 22;

  const rightArmRot =
    pose === "search"
      ? -110 + Math.cos(frame * 0.28) * 25
      : pose === "shock"
      ? 145 - Math.sin(frame * 0.5) * 12
      : pose === "laugh"
      ? -120 + Math.sin(frame * 0.35) * 15
      : pose === "peek"
      ? -135 + Math.sin(frame * 0.3) * 18
      : pose === "hug"
      ? -50
      : pose === "run"
      ? Math.sin(frame * 0.42) * 45
      : -22;

  const blink = frame % 84 >= 80;
  const mouthTalk = Math.abs(Math.sin(frame * 0.28)) * 9;

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${facing * scale}, ${scale})`}>
      {/* Minimal Ground Shadow */}
      <ellipse
        cx={0}
        cy={bodyLen + legLen - bob * 0.6}
        rx={isBaby ? 34 : 52}
        ry={9}
        fill="#141414"
        opacity={0.1}
      />

      <g transform={`rotate(${torsoLean}, 0, ${bodyLen})`}>
        {/* Torso / Minimal Dress */}
        {isRumky ? (
          <path
            d={`M 0 0 L -34 ${bodyLen} L 34 ${bodyLen} Z`}
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ) : (
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={bodyLen}
            stroke={INK}
            strokeWidth={7}
            strokeLinecap="round"
          />
        )}

        {/* Legs */}
        <g transform={`translate(0, ${bodyLen}) rotate(${leftLegRot})`}>
          <line x1={0} y1={0} x2={0} y2={legLen} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>
        <g transform={`translate(0, ${bodyLen}) rotate(${rightLegRot})`}>
          <line x1={0} y1={0} x2={0} y2={legLen} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>

        {/* Arms */}
        <g transform={`translate(0, ${bodyLen * 0.22}) rotate(${leftArmRot})`}>
          <line x1={0} y1={0} x2={0} y2={armLen} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
        </g>
        <g transform={`translate(0, ${bodyLen * 0.22}) rotate(${rightArmRot})`}>
          <line x1={0} y1={0} x2={0} y2={armLen} stroke={INK} strokeWidth={6.5} strokeLinecap="round" />
        </g>

        {/* Head */}
        <g transform={`translate(0, ${-headR + 4})`}>
          {/* Rumky Minimal Ponytail/Hair */}
          {isRumky && (
            <path
              d={`M -38 -12 Q -68 18 -46 58`}
              fill="none"
              stroke={INK}
              strokeWidth={6}
              strokeLinecap="round"
            />
          )}

          {/* Baby Minimal Pigtails */}
          {isBaby && (
            <>
              <circle cx={-38} cy={-16} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
              <circle cx={38} cy={-16} r={12} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            </>
          )}

          {/* White-Filled Minimal Head */}
          <circle cx={0} cy={0} r={headR} fill="#FFFFFF" stroke={INK} strokeWidth={6.5} />

          {/* Mukto Hair Tuft */}
          {isMukto && (
            <path
              d="M -16 -44 Q 0 -64 18 -44"
              fill="none"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          )}

          {/* Eyes */}
          {blink ? (
            <>
              <line x1={-18} y1={-4} x2={-6} y2={-4} stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <line x1={8} y1={-4} x2={20} y2={-4} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </>
          ) : pose === "shock" ? (
            <>
              <circle cx={-13} cy={-4} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <circle cx={-13} cy={-4} r={3} fill={INK} />
              <circle cx={15} cy={-4} r={9} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <circle cx={15} cy={-4} r={3} fill={INK} />
            </>
          ) : (
            <>
              <circle cx={-13} cy={-4} r={4.5} fill={INK} />
              <circle cx={15} cy={-4} r={4.5} fill={INK} />
            </>
          )}

          {/* Mukto Glasses (either on forehead or on eyes) */}
          {isMukto && (
            <g transform={`translate(0, ${glassesOnHead ? -26 : 0})`}>
              <rect
                x={-28}
                y={-14}
                width={24}
                height={18}
                rx={5}
                fill="rgba(30, 136, 229, 0.14)"
                stroke={INK}
                strokeWidth={4.5}
              />
              <rect
                x={4}
                y={-14}
                width={24}
                height={18}
                rx={5}
                fill="rgba(30, 136, 229, 0.14)"
                stroke={INK}
                strokeWidth={4.5}
              />
              <line x1={-4} y1={-5} x2={4} y2={-5} stroke={INK} strokeWidth={4.5} />
            </g>
          )}

          {/* Mouth */}
          {pose === "shock" ? (
            <ellipse cx={2} cy={18} rx={9} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
          ) : (
            <path
              d={`M -12 16 Q 2 ${18 + mouthTalk} 16 16`}
              fill="none"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          )}
        </g>
      </g>
    </g>
  );
};

const SceneCanvas: React.FC<{
  scene: SceneItem;
  durationInFrames: number;
}> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const opacity = Math.min(
    interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const groundY = 760;
  const beat = scene.acting_beat;

  // Dynamic positions per acting beat (so every scene tells the story!)
  const muktoX =
    beat === "search_glasses"
      ? 680 + Math.sin(frame * 0.08) * 70
      : beat === "dramatic_shock"
      ? 860
      : beat === "family_hug"
      ? interpolate(frame, [0, durationInFrames], [780, 890])
      : 660;

  const rumkyX =
    beat === "rumky_points"
      ? 1220
      : beat === "family_hug"
      ? interpolate(frame, [0, durationInFrames], [1140, 1020])
      : 1280;

  const babyX =
    beat === "toy_steal"
      ? interpolate(frame, [0, durationInFrames], [760, 1460])
      : beat === "peekaboo_play"
      ? 980
      : beat === "family_hug"
      ? 955
      : 980;

  const muktoPose =
    beat === "search_glasses"
      ? "search"
      : beat === "dramatic_shock"
      ? "shock"
      : beat === "family_hug"
      ? "hug"
      : "idle";

  const rumkyPose =
    beat === "rumky_points"
      ? "point"
      : beat === "family_hug"
      ? "hug"
      : "laugh";

  const babyPose =
    beat === "toy_steal"
      ? "run"
      : beat === "peekaboo_play"
      ? "peek"
      : beat === "family_hug"
      ? "hug"
      : "idle";

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, opacity }}>
      {/* Minimal Line Art Stage */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          transform: `scale(${0.98 + 0.02 * pop})`,
          transformOrigin: "center center",
        }}
      >
        {/* Subtle notebook/paper horizon line */}
        <line x1={140} y1={groundY} x2={1780} y2={groundY} stroke={INK} strokeWidth={5} strokeLinecap="round" />

        {/* Minimal Couch Prop for Peekaboo / Living Room */}
        {(beat === "peekaboo_play" || beat === "search_glasses") && (
          <g transform="translate(820, 620)">
            <rect x={0} y={40} width={320} height={100} rx={18} fill="#FFFFFF" stroke={INK} strokeWidth={5.5} />
            <rect x={24} y={0} width={272} height={60} rx={14} fill="#FFFFFF" stroke={INK} strokeWidth={5.5} />
          </g>
        )}

        {/* Rolling Toy Ball Prop */}
        {(beat === "toy_steal" || beat === "dramatic_shock") && (
          <g
            transform={`translate(${
              beat === "toy_steal" ? babyX + 75 : muktoX + 85
            }, ${groundY - 26}) rotate(${frame * 12})`}
          >
            <circle cx={0} cy={0} r={24} fill={ACCENT_GOLD} stroke={INK} strokeWidth={5} />
            <path d="M -18 0 Q 0 -16 18 0" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        )}

        {/* Falling Coffee Mug Prop on Dramatic Shock */}
        {beat === "dramatic_shock" && (
          <g
            transform={`translate(${muktoX - 115}, ${
              groundY - 170 + Math.min(120, frame * 4.5)
            }) rotate(${Math.min(110, frame * 5)})`}
          >
            <rect x={-18} y={-22} width={36} height={44} rx={6} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            <path d="M 18 -10 C 34 -10 34 12 18 12" fill="none" stroke={INK} strokeWidth={5} />
          </g>
        )}

        {/* Characters */}
        <StickCharacter
          role="rumky"
          x={rumkyX}
          y={groundY - 210}
          facing={-1}
          pose={rumkyPose}
          frame={frame}
        />

        <StickCharacter
          role="mukto"
          x={muktoX}
          y={groundY - 210}
          facing={1}
          pose={muktoPose}
          glassesOnHead={beat === "search_glasses" || beat === "rumky_points"}
          frame={frame}
        />

        <StickCharacter
          role="baby"
          x={babyX}
          y={beat === "peekaboo_play" ? groundY - 190 : groundY - 104}
          facing={beat === "toy_steal" ? 1 : -1}
          pose={babyPose}
          frame={frame}
        />

        {/* Minimal Comic Annotations (B1 Line Art Style) */}
        {beat === "search_glasses" && (
          <text
            x={muktoX - 15}
            y={groundY - 315 + Math.sin(frame * 0.25) * 10}
            fontSize={72}
            fontWeight={900}
            fill={ACCENT_BLUE}
          >
            ?
          </text>
        )}

        {beat === "dramatic_shock" && (
          <g transform={`translate(${muktoX + 55}, ${groundY - 320})`}>
            <text x={0} y={0} fontSize={84} fontWeight={900} fill={ACCENT_RED}>
              !
            </text>
          </g>
        )}

        {beat === "family_hug" && (
          <text
            x={955}
            y={groundY - 320 - (frame % 45) * 1.4}
            fontSize={64}
            fill={ACCENT_RED}
            textAnchor="middle"
          >
            ♥
          </text>
        )}
      </svg>

      {/* Crisp Bangla Subtitle Bar (Noto Sans Bengali / Lohit Bengali) */}
      <div
        style={{
          position: "absolute",
          bottom: 52,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "#141414",
          color: "#FFFFFF",
          padding: "18px 40px",
          borderRadius: 16,
          fontFamily: "'Noto Sans Bengali', 'Lohit Bengali', sans-serif",
          fontSize: 42,
          fontWeight: 700,
          lineHeight: 1.4,
          maxWidth: "86%",
          textAlign: "center",
          boxShadow: "0 10px 28px rgba(0,0,0,0.16)",
        }}
      >
        {scene.subtitle_bn}
      </div>
    </AbsoluteFill>
  );
};

export const B6StoryVideo: React.FC<B6StoryVideoProps> = ({ story }) => {
  let cursor = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      {story.scenes.map((scene, idx) => {
        const startFrame = cursor;
        const durationInFrames = Math.max(90, scene.duration_frames || 180);
        cursor += durationInFrames;

        return (
          <Sequence
            key={scene.id ?? idx}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            {scene.audio_file ? (
              <Audio src={staticFile(scene.audio_file)} />
            ) : null}
            <SceneCanvas scene={scene} durationInFrames={durationInFrames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
