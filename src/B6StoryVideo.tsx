import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface SceneItem {
  id: number;
  duration_sec: number;
  setting: "living_room" | "garden" | string;
  camera: "follow_walk" | "zoom_in" | "pan_right" | "dramatic_shake" | "wide" | string;
  emotion: "dramatic" | "mischievous" | "playful" | "surprised" | "warm" | "loving" | string;
  mukto_action: string;
  rumky_action: string;
  baby_action: string;
  narration_bn: string;
  subtitle_bn: string;
}

export interface StoryData {
  title: string;
  fps: number;
  total_frames: number;
  scenes: SceneItem[];
}

export interface B6StoryVideoProps {
  story: StoryData;
  audioSrc?: string;
}

const BackgroundLayer: React.FC<{
  setting: string;
  sceneFrame: number;
  cameraPanX: number;
}> = ({ setting, sceneFrame, cameraPanX }) => {
  const cloudShift = ((sceneFrame * 1.4) % 2400) - 300;
  const swayAngle = Math.sin(sceneFrame * 0.08) * 3.5;
  const isGarden = setting === "garden";

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{
        position: "absolute",
        inset: 0,
        transform: `translateX(${-cameraPanX * 0.25}px)`,
      }}
    >
      {isGarden ? (
        <>
          {/* Sky & Sun */}
          <rect x={0} y={0} width={1920} height={740} fill="#87CEFA" />
          <circle cx={1620} cy={170} r={85} fill="#FFD54F" />
          <circle
            cx={1620}
            cy={170}
            r={105 + Math.sin(sceneFrame * 0.1) * 8}
            fill="#FFF59D"
            opacity={0.45}
          />

          {/* Moving Clouds */}
          <g transform={`translate(${cloudShift}, 110)`}>
            <ellipse cx={0} cy={0} rx={95} ry={38} fill="#FFFFFF" opacity={0.9} />
            <ellipse cx={-55} cy={12} rx={65} ry={28} fill="#FFFFFF" opacity={0.9} />
            <ellipse cx={60} cy={10} rx={70} ry={30} fill="#FFFFFF" opacity={0.9} />
          </g>
          <g transform={`translate(${(cloudShift + 850) % 2100}, 185)`}>
            <ellipse cx={0} cy={0} rx={80} ry={32} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={-45} cy={10} rx={52} ry={24} fill="#FFFFFF" opacity={0.85} />
            <ellipse cx={48} cy={8} rx={58} ry={26} fill="#FFFFFF" opacity={0.85} />
          </g>

          {/* Distant Hills */}
          <path d="M0 620 Q480 430 980 610 T1920 560 L1920 750 L0 750 Z" fill="#7CB342" />

          {/* Swaying Garden Trees */}
          <g transform={`translate(260, 720) rotate(${swayAngle}, 0, -180)`}>
            <rect x={-18} y={-220} width={36} height={220} rx={10} fill="#6D4C41" />
            <circle cx={0} cy={-260} r={105} fill="#43A047" />
            <circle cx={-75} cy={-215} r={78} fill="#4CAF50" />
            <circle cx={75} cy={-215} r={78} fill="#4CAF50" />
          </g>
          <g transform={`translate(1660, 720) rotate(${-swayAngle}, 0, -180)`}>
            <rect x={-18} y={-220} width={36} height={220} rx={10} fill="#6D4C41" />
            <circle cx={0} cy={-260} r={105} fill="#43A047" />
            <circle cx={-75} cy={-215} r={78} fill="#4CAF50" />
            <circle cx={75} cy={-215} r={78} fill="#4CAF50" />
          </g>

          {/* Ground / Lawn */}
          <rect x={0} y={720} width={1920} height={360} fill="#66BB6A" />
          <line x1={0} y1={720} x2={1920} y2={720} stroke="#388E3C" strokeWidth={6} />
        </>
      ) : (
        <>
          {/* Cozy Living Room Wall */}
          <rect x={0} y={0} width={1920} height={740} fill="#FFF8E7" />
          {/* Window */}
          <rect x={220} y={120} width={360} height={320} rx={18} fill="#B3E5FC" stroke="#8D6E63" strokeWidth={14} />
          <line x1={400} y1={120} x2={400} y2={440} stroke="#8D6E63" strokeWidth={10} />
          <line x1={220} y1={280} x2={580} y2={280} stroke="#8D6E63" strokeWidth={10} />

          {/* Framed Wall Picture */}
          <rect x={1280} y={140} width={280} height={210} rx={12} fill="#FFE082" stroke="#5D4037" strokeWidth={12} />
          <circle cx={1420} cy={245} r={55} fill="#FF8A65" />

          {/* Floor */}
          <rect x={0} y={740} width={1920} height={340} fill="#E6C29F" />
          <line x1={0} y1={740} x2={1920} y2={740} stroke="#A1887F" strokeWidth={6} />
          {/* Rug */}
          <ellipse cx={960} cy={835} rx={640} ry={52} fill="#FFCCBC" opacity={0.75} />
        </>
      )}
    </svg>
  );
};

interface CharacterRigProps {
  role: "mukto" | "rumky" | "baby";
  x: number;
  y: number;
  scale?: number;
  action: string;
  emotion: string;
  sceneFrame: number;
  facing?: 1 | -1;
}

const CharacterRig: React.FC<CharacterRigProps> = ({
  role,
  x,
  y,
  scale = 1,
  action,
  emotion,
  sceneFrame,
  facing = 1,
}) => {
  const isWalking =
    action.includes("walk") ||
    action.includes("run") ||
    action.includes("chase") ||
    action.includes("stroll") ||
    action.includes("crawl");

  const strideFreq =
    action === "waddle_run" || action === "chase_walk"
      ? 0.42
      : isWalking
      ? 0.25
      : 0.1;

  const phase = sceneFrame * strideFreq;
  const legSwing = isWalking ? Math.sin(phase) * 34 : Math.sin(sceneFrame * 0.08) * 5;
  const armSwing = isWalking ? -Math.sin(phase) * 32 : Math.sin(sceneFrame * 0.12) * 14;
  const bodyBob =
    action === "hop_joy"
      ? -Math.abs(Math.sin(sceneFrame * 0.28)) * 34
      : isWalking
      ? -Math.abs(Math.cos(phase)) * 12
      : Math.sin(sceneFrame * 0.12) * 5;

  const tilt =
    action === "walk_dramatic"
      ? Math.sin(phase) * 7 + 5
      : action === "dramatic_gasp"
      ? -8
      : Math.sin(sceneFrame * 0.1) * 2.5;

  // Periodic eye blink every ~90 frames
  const blinkCycle = sceneFrame % 96;
  const isBlinking = blinkCycle >= 90 && blinkCycle <= 93;

  // Mouth talk / expression animation
  const mouthOpen = Math.abs(Math.sin(sceneFrame * 0.32)) * 9 + 2;

  const isMukto = role === "mukto";
  const isRumky = role === "rumky";

  const shirtColor = isMukto ? "#1E88E5" : isRumky ? "#EC407A" : "#FFB300";
  const pantsColor = isMukto ? "#263238" : isRumky ? "#880E4F" : "#FFF8E1";
  const skinColor = "#FFCCBC";
  const hairColor = isMukto ? "#212121" : isRumky ? "#3E2723" : "#4E342E";

  const headRadius = role === "baby" ? 44 : 52;
  const torsoHeight = role === "baby" ? 56 : 96;
  const legLength = role === "baby" ? 36 : 82;

  return (
    <g
      transform={`translate(${x}, ${y + bodyBob}) scale(${facing * scale}, ${scale}) rotate(${tilt})`}
    >
      {/* Ground Shadow */}
      <ellipse
        cx={0}
        cy={torsoHeight + legLength - bodyBob * 0.7}
        rx={role === "baby" ? 42 : 58}
        ry={14}
        fill="#000000"
        opacity={0.18}
      />

      {/* Back Arm */}
      <g
        transform={`translate(0, 14) rotate(${
          action === "hug_pose" ? -55 : armSwing
        })`}
      >
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={role === "baby" ? 38 : 66}
          stroke={shirtColor}
          strokeWidth={role === "baby" ? 14 : 18}
          strokeLinecap="round"
        />
        <circle
          cx={0}
          cy={role === "baby" ? 40 : 68}
          r={role === "baby" ? 8 : 10}
          fill={skinColor}
        />
      </g>

      {/* Back Leg */}
      <g transform={`translate(-8, ${torsoHeight}) rotate(${-legSwing})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={legLength}
          stroke={pantsColor}
          strokeWidth={role === "baby" ? 15 : 20}
          strokeLinecap="round"
        />
        <ellipse
          cx={8}
          cy={legLength + 4}
          rx={16}
          ry={8}
          fill="#37474F"
        />
      </g>

      {/* Torso */}
      {isRumky ? (
        <path
          d={`M -28 0 L 28 0 L 42 ${torsoHeight + 16} L -42 ${torsoHeight + 16} Z`}
          fill={shirtColor}
          stroke="#212121"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      ) : (
        <rect
          x={-26}
          y={0}
          width={52}
          height={torsoHeight}
          rx={18}
          fill={shirtColor}
          stroke="#212121"
          strokeWidth={3}
        />
      )}

      {/* Front Leg */}
      <g transform={`translate(10, ${torsoHeight}) rotate(${legSwing})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={legLength}
          stroke={pantsColor}
          strokeWidth={role === "baby" ? 15 : 20}
          strokeLinecap="round"
        />
        <ellipse
          cx={8}
          cy={legLength + 4}
          rx={16}
          ry={8}
          fill="#263238"
        />
      </g>

      {/* Front Arm (can wave or search glasses) */}
      <g
        transform={`translate(6, 16) rotate(${
          action === "stroll_wave"
            ? -115 + Math.sin(sceneFrame * 0.35) * 24
            : action === "search_glasses"
            ? -85 + Math.cos(sceneFrame * 0.25) * 20
            : action === "hug_pose"
            ? -45
            : -armSwing
        })`}
      >
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={role === "baby" ? 38 : 66}
          stroke={shirtColor}
          strokeWidth={role === "baby" ? 14 : 18}
          strokeLinecap="round"
        />
        <circle
          cx={0}
          cy={role === "baby" ? 40 : 68}
          r={role === "baby" ? 8 : 10}
          fill={skinColor}
        />
      </g>

      {/* Head Group */}
      <g transform={`translate(0, ${-headRadius + 6})`}>
        {/* Baby Pigtails */}
        {role === "baby" && (
          <>
            <circle
              cx={-42}
              cy={-16}
              r={16}
              fill={hairColor}
              transform={`rotate(${Math.sin(sceneFrame * 0.25) * 14}, -42, -16)`}
            />
            <circle
              cx={42}
              cy={-16}
              r={16}
              fill={hairColor}
              transform={`rotate(${-Math.sin(sceneFrame * 0.25) * 14}, 42, -16)`}
            />
          </>
        )}

        {/* Rumky Long Hair Back */}
        {isRumky && (
          <path
            d={`M -48 -10 Q -62 45 -44 82 L 44 82 Q 62 45 48 -10 Z`}
            fill={hairColor}
          />
        )}

        {/* Head Circle */}
        <circle
          cx={0}
          cy={0}
          r={headRadius}
          fill={skinColor}
          stroke="#212121"
          strokeWidth={3.5}
        />

        {/* Hair Top */}
        <path
          d={`M ${-headRadius} -8 Q 0 ${-headRadius - 28} ${headRadius} -8 Q ${
            headRadius - 10
          } ${-headRadius + 14} 0 ${-headRadius + 10} Q ${-headRadius + 10} ${
            -headRadius + 14
          } ${-headRadius} -8 Z`}
          fill={hairColor}
        />

        {/* Eyes */}
        {isBlinking ? (
          <>
            <line x1={-22} y1={-4} x2={-10} y2={-4} stroke="#212121" strokeWidth={3} />
            <line x1={12} y1={-4} x2={24} y2={-4} stroke="#212121" strokeWidth={3} />
          </>
        ) : emotion === "surprised" && isMukto ? (
          <>
            <circle cx={-16} cy={-4} r={10} fill="#FFFFFF" stroke="#212121" strokeWidth={2.5} />
            <circle cx={-16} cy={-4} r={4} fill="#212121" />
            <circle cx={18} cy={-4} r={10} fill="#FFFFFF" stroke="#212121" strokeWidth={2.5} />
            <circle cx={18} cy={-4} r={4} fill="#212121" />
          </>
        ) : (
          <>
            <circle cx={-16} cy={-4} r={5.5} fill="#212121" />
            <circle cx={18} cy={-4} r={5.5} fill="#212121" />
            <circle cx={-14} cy={-6} r={2} fill="#FFFFFF" />
            <circle cx={20} cy={-6} r={2} fill="#FFFFFF" />
          </>
        )}

        {/* Mukto's Signature Glasses */}
        {isMukto && (
          <g
            transform={`translate(${
              action === "dramatic_gasp" ? Math.sin(sceneFrame * 0.5) * 4 : 0
            }, ${action === "dramatic_gasp" ? 6 : 0})`}
          >
            <rect
              x={-31}
              y={-15}
              width={28}
              height={22}
              rx={6}
              fill="rgba(255,255,255,0.22)"
              stroke="#111111"
              strokeWidth={3.5}
            />
            <rect
              x={5}
              y={-15}
              width={28}
              height={22}
              rx={6}
              fill="rgba(255,255,255,0.22)"
              stroke="#111111"
              strokeWidth={3.5}
            />
            <line x1={-3} y1={-4} x2={5} y2={-4} stroke="#111111" strokeWidth={3.5} />
          </g>
        )}

        {/* Expressive Eyebrows */}
        <line
          x1={-25}
          y1={emotion === "dramatic" || emotion === "surprised" ? -24 : -18}
          x2={-8}
          y2={emotion === "dramatic" ? -16 : -20}
          stroke="#212121"
          strokeWidth={3}
          strokeLinecap="round"
        />
        <line
          x1={10}
          y1={emotion === "dramatic" ? -16 : -20}
          x2={27}
          y2={emotion === "dramatic" || emotion === "surprised" ? -24 : -18}
          stroke="#212121"
          strokeWidth={3}
          strokeLinecap="round"
        />

        {/* Rosy Cheeks for Rumky & Baby */}
        {(isRumky || role === "baby") && (
          <>
            <ellipse cx={-28} cy={8} rx={9} ry={5} fill="#FF8A80" opacity={0.55} />
            <ellipse cx={28} cy={8} rx={9} ry={5} fill="#FF8A80" opacity={0.55} />
          </>
        )}

        {/* Mouth (Animated Talk / Smile / Surprised) */}
        {emotion === "surprised" && isMukto ? (
          <ellipse cx={2} cy={22} rx={9} ry={12} fill="#D32F2F" stroke="#212121" strokeWidth={2.5} />
        ) : (
          <path
            d={`M -12 18 Q 2 ${18 + mouthOpen} 16 18`}
            fill={mouthOpen > 5 ? "#E57373" : "none"}
            stroke="#212121"
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
};

export const B6StoryVideo: React.FC<B6StoryVideoProps> = ({ story, audioSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let runningStart = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#111827", fontFamily: "sans-serif" }}>
      {audioSrc ? <Audio src={audioSrc} /> : null}

      {story.scenes.map((scene, idx) => {
        const startFrame = runningStart;
        const durationInFrames = Math.max(30, Math.round((scene.duration_sec || 10) * fps));
        runningStart += durationInFrames;

        return (
          <Sequence
            key={scene.id ?? idx}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <SceneRenderer scene={scene} durationInFrames={durationInFrames} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneRenderer: React.FC<{
  scene: SceneItem;
  durationInFrames: number;
}> = ({ scene, durationInFrames }) => {
  const sceneFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterProgress = spring({
    frame: sceneFrame,
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const fadeIn = interpolate(sceneFrame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const fadeOut = interpolate(
    sceneFrame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const sceneOpacity = Math.min(fadeIn, fadeOut);

  // Camera zoom, pan & shake
  let camScale = 1.0 + interpolate(sceneFrame, [0, durationInFrames], [0, 0.06]);
  let camX = 0;
  let camY = 0;

  if (scene.camera === "zoom_in") {
    camScale = interpolate(sceneFrame, [0, durationInFrames], [1.0, 1.18]);
  } else if (scene.camera === "pan_right") {
    camX = interpolate(sceneFrame, [0, durationInFrames], [-90, 90]);
  } else if (scene.camera === "follow_walk") {
    camX = interpolate(sceneFrame, [0, durationInFrames], [-140, 140]);
  } else if (scene.camera === "dramatic_shake") {
    const shakeMag = sceneFrame < 45 ? Math.sin(sceneFrame * 1.4) * 14 : 0;
    camX = shakeMag;
    camY = Math.cos(sceneFrame * 1.7) * (shakeMag * 0.6);
  }

  // Character X positions with real movement across frames
  const muktoX =
    scene.mukto_action === "hug_pose"
      ? interpolate(sceneFrame, [0, durationInFrames], [760, 860])
      : interpolate(sceneFrame, [0, durationInFrames], [420, 1120]);

  const rumkyX =
    scene.rumky_action === "hug_pose"
      ? interpolate(sceneFrame, [0, durationInFrames], [1220, 980])
      : interpolate(sceneFrame, [0, durationInFrames], [1380, 1260]);

  const babyX =
    scene.baby_action === "hop_joy"
      ? interpolate(sceneFrame, [0, durationInFrames], [940, 1080])
      : interpolate(sceneFrame, [0, durationInFrames], [640, 1360]);

  const groundY = 740;

  return (
    <AbsoluteFill
      style={{
        opacity: sceneOpacity,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${camScale * (0.97 + 0.03 * enterProgress)}) translate(${camX}px, ${camY}px)`,
          transformOrigin: "center center",
        }}
      >
        <BackgroundLayer
          setting={scene.setting}
          sceneFrame={sceneFrame}
          cameraPanX={camX}
        />

        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Floating Emotion Badges / Motion Effects */}
          {scene.emotion === "dramatic" || scene.emotion === "surprised" ? (
            <g transform={`translate(${muktoX + 55}, ${groundY - 260 + Math.sin(sceneFrame * 0.25) * 12})`}>
              <text x={0} y={0} fontSize={68} fontWeight={900} fill="#E53935">
                !
              </text>
            </g>
          ) : null}

          {scene.emotion === "warm" || scene.emotion === "loving" ? (
            <g transform={`translate(${(muktoX + rumkyX) / 2}, ${groundY - 290 - (sceneFrame % 40) * 1.5})`}>
              <text x={0} y={0} fontSize={44} fill="#E91E63">
                ♥
              </text>
            </g>
          ) : null}

          {/* Rumky */}
          <CharacterRig
            role="rumky"
            x={rumkyX}
            y={groundY - 178}
            scale={1.05}
            action={scene.rumky_action}
            emotion="warm"
            sceneFrame={sceneFrame}
            facing={scene.rumky_action === "hug_pose" ? -1 : 1}
          />

          {/* Mukto (27yo dad with glasses) */}
          <CharacterRig
            role="mukto"
            x={muktoX}
            y={groundY - 178}
            scale={1.12}
            action={scene.mukto_action}
            emotion={scene.emotion}
            sceneFrame={sceneFrame}
            facing={1}
          />

          {/* Baby Girl (1.5yo toddler) */}
          <CharacterRig
            role="baby"
            x={babyX}
            y={groundY - 92}
            scale={0.85}
            action={scene.baby_action}
            emotion={scene.emotion}
            sceneFrame={sceneFrame}
            facing={scene.baby_action === "waddle_run" ? 1 : -1}
          />
        </svg>
      </div>

      {/* Bangla Subtitle Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(15, 23, 42, 0.84)",
          color: "#FFFFFF",
          padding: "16px 36px",
          borderRadius: 18,
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.35,
          maxWidth: "82%",
          textAlign: "center",
          border: "2px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        {scene.subtitle_bn}
      </div>
    </AbsoluteFill>
  );
};
