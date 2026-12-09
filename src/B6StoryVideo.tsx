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

const OUTLINE = "#1E293B";
const GROUND_Y = 820;

// Parabolic jump helper: returns height above ground (>= 0)
function parabolicJump(
  frame: number,
  startFrame: number,
  durationFrames: number,
  peakHeight: number
): number {
  const t = (frame - startFrame) / durationFrames;
  if (t <= 0 || t >= 1) return 0;
  return 4 * peakHeight * t * (1 - t);
}

// Bouncing ball with gravity damping
function bouncingHeight(
  frame: number,
  startFrame: number,
  firstPeak: number,
  bounceDuration: number
): number {
  const elapsed = frame - startFrame;
  if (elapsed < 0) return 0;
  const bounceIndex = Math.floor(elapsed / bounceDuration);
  if (bounceIndex > 4) return 0;
  const localT = (elapsed % bounceDuration) / bounceDuration;
  const peak = firstPeak * Math.pow(0.55, bounceIndex);
  return 4 * peak * localT * (1 - localT);
}

const LivingRoomBackground: React.FC<{ frame: number }> = ({ frame }) => {
  const cloudX = ((frame * 0.45) % 420) - 80;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FDE6C4" />
        </linearGradient>
        <linearGradient id="floorGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6A77A" />
          <stop offset="100%" stopColor="#B88354" />
        </linearGradient>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
      </defs>

      {/* Wall & Baseboard */}
      <rect x={0} y={0} width={1920} height={740} fill="url(#wallGrad)" />
      <rect x={0} y={718} width={1920} height={24} fill="#E7C8A0" stroke={OUTLINE} strokeWidth={3} />

      {/* Floor */}
      <rect x={0} y={740} width={1920} height={340} fill="url(#floorGrad)" />
      <line x1={0} y1={740} x2={1920} y2={740} stroke={OUTLINE} strokeWidth={4} />
      {/* Subtle floor planks */}
      <line x1={0} y1={820} x2={1920} y2={820} stroke="#A16E42" strokeWidth={2} opacity={0.4} />
      <line x1={0} y1={910} x2={1920} y2={910} stroke="#A16E42" strokeWidth={2} opacity={0.4} />

      {/* Sunlit Window (Left) */}
      <g transform="translate(150, 110)">
        <rect x={0} y={0} width={340} height={310} rx={14} fill="url(#skyGrad)" stroke={OUTLINE} strokeWidth={5} />
        {/* Sun */}
        <circle cx={260} cy={72} r={34} fill="#FDE047" />
        {/* Drifting Cloud clipped to window */}
        <clipPath id="winClip">
          <rect x={6} y={6} width={328} height={298} rx={10} />
        </clipPath>
        <g clipPath="url(#winClip)">
          <g transform={`translate(${cloudX}, 95)`}>
            <ellipse cx={0} cy={0} rx={52} ry={22} fill="#FFFFFF" opacity={0.92} />
            <ellipse cx={-28} cy={8} rx={32} ry={16} fill="#FFFFFF" opacity={0.92} />
            <ellipse cx={30} cy={8} rx={34} ry={16} fill="#FFFFFF" opacity={0.92} />
          </g>
        </g>
        {/* Window Panes */}
        <line x1={170} y1={0} x2={170} y2={310} stroke={OUTLINE} strokeWidth={5} />
        <line x1={0} y1={155} x2={340} y2={155} stroke={OUTLINE} strokeWidth={5} />
        {/* Teal Curtains */}
        <path d="M -22 -12 L 62 -12 Q 38 155 18 335 L -22 335 Z" fill="#0D9488" stroke={OUTLINE} strokeWidth={4} />
        <path d="M 362 -12 L 278 -12 Q 302 155 322 335 L 362 335 Z" fill="#0D9488" stroke={OUTLINE} strokeWidth={4} />
        {/* Curtain Rod */}
        <rect x={-38} y={-22} width={416} height={14} rx={7} fill="#78350F" stroke={OUTLINE} strokeWidth={3.5} />
      </g>

      {/* Framed Family Wall Art (Center) */}
      <g transform="translate(805, 135)">
        <rect x={0} y={0} width={290} height={195} rx={10} fill="#FEF3C7" stroke="#78350F" strokeWidth={10} />
        <rect x={14} y={14} width={262} height={167} rx={4} fill="#DBEAFE" stroke={OUTLINE} strokeWidth={2.5} />
        <path d="M 14 145 Q 90 95 160 135 T 276 125 L 276 181 L 14 181 Z" fill="#86EFAC" />
        <circle cx={215} cy={58} r={22} fill="#FBBF24" />
      </g>

      {/* Wooden Bookshelf (Right) */}
      <g transform="translate(1480, 290)">
        <rect x={0} y={0} width={260} height={440} rx={10} fill="#92400E" stroke={OUTLINE} strokeWidth={5} />
        <rect x={16} y={20} width={228} height={120} rx={4} fill="#78350F" />
        <rect x={16} y={160} width={228} height={120} rx={4} fill="#78350F" />
        <rect x={16} y={300} width={228} height={120} rx={4} fill="#78350F" />
        {/* Colorful Books */}
        <rect x={28} y={48} width={28} height={92} rx={3} fill="#EF4444" stroke={OUTLINE} strokeWidth={3} />
        <rect x={58} y={56} width={24} height={84} rx={3} fill="#3B82F6" stroke={OUTLINE} strokeWidth={3} />
        <rect x={84} y={42} width={30} height={98} rx={3} fill="#10B981" stroke={OUTLINE} strokeWidth={3} />
        <rect x={116} y={60} width={26} height={80} rx={3} fill="#F59E0B" stroke={OUTLINE} strokeWidth={3} />
        {/* Potted Plant on Shelf */}
        <rect x={166} y={232} width={52} height={48} rx={6} fill="#EA580C" stroke={OUTLINE} strokeWidth={3.5} />
        <path d="M 192 232 Q 165 190 178 175 Q 192 195 192 232 Z" fill="#22C55E" stroke={OUTLINE} strokeWidth={3} />
        <path d="M 192 232 Q 222 190 208 174 Q 192 196 192 232 Z" fill="#16A34A" stroke={OUTLINE} strokeWidth={3} />
      </g>

      {/* Cozy Patterned Rug */}
      <ellipse cx={960} cy={835} rx={660} ry={78} fill="#FDBA74" stroke={OUTLINE} strokeWidth={4} />
      <ellipse cx={960} cy={835} rx={590} ry={58} fill="#FFEDD5" stroke="#EA580C" strokeWidth={3} strokeDasharray="14 10" />

      {/* Plush Living Room Sofa (Center-Back) */}
      <g transform="translate(620, 520)">
        {/* Sofa Back */}
        <rect x={30} y={0} width={620} height={150} rx={32} fill="#3B82F6" stroke={OUTLINE} strokeWidth={5} />
        {/* Cushions */}
        <rect x={44} y={96} width={292} height={95} rx={20} fill="#60A5FA" stroke={OUTLINE} strokeWidth={4.5} />
        <rect x={344} y={96} width={292} height={95} rx={20} fill="#60A5FA" stroke={OUTLINE} strokeWidth={4.5} />
        {/* Armrests */}
        <rect x={0} y={76} width={54} height={140} rx={22} fill="#2563EB" stroke={OUTLINE} strokeWidth={5} />
        <rect x={626} y={76} width={54} height={140} rx={22} fill="#2563EB" stroke={OUTLINE} strokeWidth={5} />
        {/* Throw Pillow */}
        <rect x={70} y={45} width={78} height={72} rx={14} fill="#FACC15" stroke={OUTLINE} strokeWidth={4} transform="rotate(-8, 109, 81)" />
        {/* Sofa Legs */}
        <rect x={36} y={214} width={20} height={26} rx={4} fill="#78350F" stroke={OUTLINE} strokeWidth={3.5} />
        <rect x={624} y={214} width={20} height={26} rx={4} fill="#78350F" stroke={OUTLINE} strokeWidth={3.5} />
      </g>
    </svg>
  );
};

interface CharacterProps {
  role: "mukto" | "rumky" | "baby";
  x: number;
  feetY: number; // Strictly anchored at the bottom of the feet!
  facing?: 1 | -1;
  isWalking?: boolean;
  walkSpeed?: number;
  jumpHeight?: number;
  crouch?: number; // 0 to 1
  armPose?: "neutral" | "search" | "shock" | "point" | "wave" | "hug" | "reach_glasses" | "hold_cup";
  expression?: "calm" | "happy" | "confused" | "shocked" | "mischievous" | "loving";
  glassesPos?: "eyes" | "forehead" | "sliding";
  glassesSlideProgress?: number; // 0 = forehead, 1 = eyes
  frame: number;
}

const IllustratedCharacter: React.FC<CharacterProps> = ({
  role,
  x,
  feetY,
  facing = 1,
  isWalking = false,
  walkSpeed = 0.24,
  jumpHeight = 0,
  crouch = 0,
  armPose = "neutral",
  expression = "calm",
  glassesPos = "eyes",
  glassesSlideProgress = 0,
  frame,
}) => {
  const isMukto = role === "mukto";
  const isRumky = role === "rumky";
  const isBaby = role === "baby";

  // Proportions anchored from feet (y = 0) going UPWARD (negative y)
  const legLen = isBaby ? 54 : 112;
  const torsoLen = isBaby ? 66 : 118;
  const headR = isBaby ? 44 : 48;
  const armLen = isBaby ? 46 : 86;

  // Grounded walk cycle (ONLY moves legs when isWalking === true!)
  const phase = frame * walkSpeed;
  const stride = isWalking ? Math.sin(phase) : 0;
  const leftLegAngle = isWalking ? stride * 26 : 0;
  const rightLegAngle = isWalking ? -stride * 26 : 0;
  // Subtle natural hip rise on walk contact (zero bobbing when standing still!)
  const walkHipLift = isWalking ? Math.abs(Math.cos(phase)) * 6 : 0;
  const crouchDrop = crouch * (isBaby ? 14 : 26);

  const hipY = -(legLen - crouchDrop + walkHipLift);
  const shoulderY = hipY - torsoLen + 12;
  const headY = shoulderY - headR - 6;

  const torsoLean =
    armPose === "search"
      ? 12
      : armPose === "shock"
      ? -10
      : armPose === "hug"
      ? 8
      : isWalking
      ? 5
      : 0;

  // Smooth arm angles based on acting pose (no random dancing)
  let backArmAngle = isWalking ? stride * 24 : 10;
  let frontArmAngle = isWalking ? -stride * 24 : -10;

  if (armPose === "search") {
    backArmAngle = -35;
    frontArmAngle = -75 + Math.sin(frame * 0.14) * 14;
  } else if (armPose === "shock") {
    backArmAngle = -140;
    frontArmAngle = -150;
  } else if (armPose === "point") {
    backArmAngle = 14;
    frontArmAngle = -92; // Smooth steady pointing arm
  } else if (armPose === "wave") {
    backArmAngle = -135 + Math.sin(frame * 0.25) * 16;
    frontArmAngle = -135 - Math.sin(frame * 0.25) * 16;
  } else if (armPose === "hug") {
    backArmAngle = -55;
    frontArmAngle = -45;
  } else if (armPose === "reach_glasses") {
    backArmAngle = 12;
    frontArmAngle = -135;
  } else if (armPose === "hold_cup") {
    backArmAngle = 12;
    frontArmAngle = -58;
  }

  // Palette per character (consistent across all scenes)
  const skin = "#FCD5B5";
  const hair = isMukto ? "#1E293B" : isRumky ? "#292524" : "#3F2E26";
  const topColor = isMukto ? "#0284C7" : isRumky ? "#EC4899" : "#FACC15";
  const bottomColor = isMukto ? "#334155" : isRumky ? "#BE185D" : "#FFFFFF";
  const shoeColor = isMukto ? "#0F172A" : isRumky ? "#9D174D" : "#F97316";

  const blink = frame % 110 >= 106;
  const mouthOpen =
    expression === "shocked"
      ? 14
      : expression === "happy" || expression === "mischievous"
      ? 7
      : 2;

  // Glasses Y offset for Mukto
  const glassesOffsetY =
    glassesPos === "forehead"
      ? -25
      : glassesPos === "sliding"
      ? interpolate(glassesSlideProgress, [0, 1], [-25, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <g transform={`translate(${x}, ${feetY})`}>
      {/* Grounded Shadow (shrinks slightly when jumping, stays on floor!) */}
      <ellipse
        cx={0}
        cy={2}
        rx={(isBaby ? 38 : 54) * Math.max(0.55, 1 - jumpHeight / 260)}
        ry={11}
        fill="#0F172A"
        opacity={0.18}
      />

      {/* Character Body (lifts by jumpHeight) */}
      <g transform={`translate(0, ${-jumpHeight}) scale(${facing}, 1)`}>
        {/* Back Leg */}
        <g transform={`translate(-10, ${hipY}) rotate(${rightLegAngle})`}>
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={legLen - crouchDrop}
            stroke={bottomColor}
            strokeWidth={isBaby ? 16 : 22}
            strokeLinecap="round"
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={legLen - crouchDrop}
            stroke={OUTLINE}
            strokeWidth={isBaby ? 16 : 22}
            strokeLinecap="round"
            opacity={0.12}
          />
          <ellipse
            cx={8}
            cy={legLen - crouchDrop}
            rx={isBaby ? 14 : 20}
            ry={isBaby ? 8 : 10}
            fill={shoeColor}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        </g>

        {/* Front Leg */}
        <g transform={`translate(10, ${hipY}) rotate(${leftLegAngle})`}>
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={legLen - crouchDrop}
            stroke={bottomColor}
            strokeWidth={isBaby ? 16 : 22}
            strokeLinecap="round"
          />
          <ellipse
            cx={8}
            cy={legLen - crouchDrop}
            rx={isBaby ? 14 : 20}
            ry={isBaby ? 8 : 10}
            fill={shoeColor}
            stroke={OUTLINE}
            strokeWidth={3.5}
          />
        </g>

        {/* Upper Body Group (leans from hip) */}
        <g transform={`rotate(${torsoLean}, 0, ${hipY})`}>
          {/* Back Arm */}
          <g transform={`translate(-12, ${shoulderY + 8}) rotate(${backArmAngle})`}>
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={armLen}
              stroke={topColor}
              strokeWidth={isBaby ? 14 : 18}
              strokeLinecap="round"
            />
            <circle cx={0} cy={armLen} r={isBaby ? 8 : 10} fill={skin} stroke={OUTLINE} strokeWidth={3} />
          </g>

          {/* Torso / Dress */}
          {isRumky ? (
            <g>
              <path
                d={`M -26 ${shoulderY} L 26 ${shoulderY} L 44 ${hipY + 26} L -44 ${hipY + 26} Z`}
                fill={topColor}
                stroke={OUTLINE}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              {/* Gold Dupatta Accent */}
              <path
                d={`M -20 ${shoulderY + 4} Q 6 ${shoulderY + 55} 30 ${hipY + 12}`}
                fill="none"
                stroke="#FDE047"
                strokeWidth={9}
                strokeLinecap="round"
              />
            </g>
          ) : isBaby ? (
            <path
              d={`M -22 ${shoulderY} L 22 ${shoulderY} L 34 ${hipY + 14} L -34 ${hipY + 14} Z`}
              fill={topColor}
              stroke={OUTLINE}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          ) : (
            <rect
              x={-28}
              y={shoulderY}
              width={56}
              height={torsoLen}
              rx={18}
              fill={topColor}
              stroke={OUTLINE}
              strokeWidth={4.5}
            />
          )}

          {/* Front Arm */}
          <g transform={`translate(12, ${shoulderY + 8}) rotate(${frontArmAngle})`}>
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={armLen}
              stroke={topColor}
              strokeWidth={isBaby ? 14 : 18}
              strokeLinecap="round"
            />
            <circle cx={0} cy={armLen} r={isBaby ? 8 : 10} fill={skin} stroke={OUTLINE} strokeWidth={3} />
            {/* Optional Teacup in Rumky's hand */}
            {armPose === "hold_cup" && (
              <g transform={`translate(10, ${armLen - 4}) rotate(${-frontArmAngle})`}>
                <rect x={-12} y={-10} width={24} height={22} rx={5} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3.5} />
                <path d="M 12 -4 C 22 -4 22 8 12 8" fill="none" stroke={OUTLINE} strokeWidth={3} />
              </g>
            )}
          </g>

          {/* Head */}
          <g transform={`translate(0, ${headY})`}>
            {/* Rumky Hair Bun */}
            {isRumky && (
              <>
                <circle cx={-38} cy={-10} r={20} fill={hair} stroke={OUTLINE} strokeWidth={4} />
                <path d="M -42 -12 Q -52 30 -36 62 L 36 62 Q 48 30 42 -12 Z" fill={hair} />
              </>
            )}

            {/* Baby Pigtails + Yellow Bows */}
            {isBaby && (
              <>
                <circle cx={-42} cy={-16} r={14} fill={hair} stroke={OUTLINE} strokeWidth={3.5} />
                <circle cx={42} cy={-16} r={14} fill={hair} stroke={OUTLINE} strokeWidth={3.5} />
                <circle cx={-34} cy={-26} r={7} fill="#FACC15" stroke={OUTLINE} strokeWidth={2.5} />
                <circle cx={34} cy={-26} r={7} fill="#FACC15" stroke={OUTLINE} strokeWidth={2.5} />
              </>
            )}

            {/* Face Circle */}
            <circle cx={0} cy={0} r={headR} fill={skin} stroke={OUTLINE} strokeWidth={4.5} />

            {/* Hair Crown */}
            <path
              d={`M ${-headR + 2} -10 Q 0 ${-headR - 22} ${headR - 2} -10 Q ${
                headR - 14
              } ${-headR + 18} 0 ${-headR + 12} Q ${-headR + 14} ${
                -headR + 18
              } ${-headR + 2} -10 Z`}
              fill={hair}
            />

            {/* Rosy Cheeks */}
            {(isRumky || isBaby) && (
              <>
                <ellipse cx={-24} cy={10} rx={8} ry={4.5} fill="#FB7185" opacity={0.5} />
                <ellipse cx={24} cy={10} rx={8} ry={4.5} fill="#FB7185" opacity={0.5} />
              </>
            )}

            {/* Eyes */}
            {blink ? (
              <>
                <line x1={-18} y1={-2} x2={-6} y2={-2} stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
                <line x1={8} y1={-2} x2={20} y2={-2} stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
              </>
            ) : expression === "shocked" ? (
              <>
                <circle cx={-12} cy={-2} r={9} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
                <circle cx={-12} cy={-2} r={3.5} fill={OUTLINE} />
                <circle cx={14} cy={-2} r={9} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={3} />
                <circle cx={14} cy={-2} r={3.5} fill={OUTLINE} />
              </>
            ) : (
              <>
                <circle cx={-12} cy={-2} r={5} fill={OUTLINE} />
                <circle cx={14} cy={-2} r={5} fill={OUTLINE} />
                <circle cx={-10} cy={-4} r={1.8} fill="#FFFFFF" />
                <circle cx={16} cy={-4} r={1.8} fill="#FFFFFF" />
              </>
            )}

            {/* Eyebrows */}
            <line
              x1={-22}
              y1={expression === "confused" ? -18 : expression === "shocked" ? -22 : -15}
              x2={-6}
              y2={expression === "confused" ? -13 : -16}
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <line
              x1={8}
              y1={expression === "confused" ? -13 : -16}
              x2={24}
              y2={expression === "confused" ? -18 : expression === "shocked" ? -22 : -15}
              stroke={OUTLINE}
              strokeWidth={3.5}
              strokeLinecap="round"
            />

            {/* Mukto's Signature Glasses */}
            {isMukto && (
              <g transform={`translate(0, ${glassesOffsetY})`}>
                <rect
                  x={-28}
                  y={-13}
                  width={24}
                  height={19}
                  rx={5}
                  fill="rgba(255,255,255,0.28)"
                  stroke={OUTLINE}
                  strokeWidth={4}
                />
                <rect
                  x={4}
                  y={-13}
                  width={24}
                  height={19}
                  rx={5}
                  fill="rgba(255,255,255,0.28)"
                  stroke={OUTLINE}
                  strokeWidth={4}
                />
                <line x1={-4} y1={-4} x2={4} y2={-4} stroke={OUTLINE} strokeWidth={4} />
              </g>
            )}

            {/* Mouth */}
            {expression === "shocked" ? (
              <ellipse cx={2} cy={18} rx={9} ry={12} fill="#EF4444" stroke={OUTLINE} strokeWidth={3.5} />
            ) : expression === "confused" ? (
              <path d="M -10 18 Q 2 14 14 19" fill="none" stroke={OUTLINE} strokeWidth={3.5} strokeLinecap="round" />
            ) : (
              <path
                d={`M -12 15 Q 2 ${17 + mouthOpen} 16 15`}
                fill={mouthOpen > 6 ? "#FB7185" : "none"}
                stroke={OUTLINE}
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            )}
          </g>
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

  const opacity = Math.min(
    interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const beat = scene.acting_beat;

  // --- Scene-by-scene grounded choreography & physics ---
  let muktoX = 620;
  let muktoWalking = false;
  let muktoFacing: 1 | -1 = 1;
  let muktoJump = 0;
  let muktoCrouch = 0;
  let muktoArm: CharacterProps["armPose"] = "neutral";
  let muktoExpr: CharacterProps["expression"] = "calm";
  let muktoGlasses: CharacterProps["glassesPos"] = "eyes";
  let muktoGlassesSlide = 0;

  let rumkyX = 1280;
  let rumkyWalking = false;
  let rumkyFacing: 1 | -1 = -1;
  let rumkyArm: CharacterProps["armPose"] = "hold_cup";
  let rumkyExpr: CharacterProps["expression"] = "calm";

  let babyX = 960;
  let babyFeetY = GROUND_Y;
  let babyWalking = false;
  let babyFacing: 1 | -1 = 1;
  let babyArm: CharacterProps["armPose"] = "neutral";
  let babyExpr: CharacterProps["expression"] = "happy";

  let showBall = false;
  let ballX = 920;
  let ballY = GROUND_Y - 24;

  let showMug = false;
  let mugX = 660;
  let mugY = GROUND_Y - 160;
  let mugRot = 0;

  if (beat === "search_glasses") {
    // Mukto walks in from left (frames 0..45), then stops with planted feet and searches
    muktoX = interpolate(frame, [0, 45], [320, 660], { extrapolateRight: "clamp" });
    muktoWalking = frame < 45;
    muktoFacing = frame > 95 && frame < 140 ? -1 : 1;
    muktoArm = frame >= 45 ? "search" : "neutral";
    muktoExpr = "confused";
    muktoGlasses = "forehead";

    rumkyX = 1320;
    rumkyArm = "hold_cup";
    rumkyExpr = "happy";

    babyX = 980;
    babyFacing = -1;
    babyExpr = "happy";
  } else if (beat === "toy_steal") {
    // Baby runs across the room with the bouncing ball while Mukto is still searching
    muktoX = 560;
    muktoArm = "search";
    muktoExpr = "confused";
    muktoGlasses = "forehead";

    babyX = interpolate(frame, [10, durationInFrames - 20], [820, 1460], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    babyWalking = frame >= 10 && frame <= durationInFrames - 20;
    babyFacing = 1;
    babyExpr = "mischievous";

    showBall = true;
    ballX = babyX + 58;
    ballY = GROUND_Y - 24 - bouncingHeight(frame, 10, 75, 28);

    rumkyX = 1280;
    rumkyExpr = "happy";
  } else if (beat === "dramatic_shock") {
    // Ball rolls into Mukto's foot -> Mukto jumps with parabolic gravity, mug flies & falls!
    muktoX = 760;
    muktoGlasses = "forehead";
    const shockFrame = 28;

    showBall = true;
    ballX = interpolate(frame, [0, shockFrame, shockFrame + 35], [1060, 815, 860], {
      extrapolateRight: "clamp",
    });
    ballY = GROUND_Y - 24;

    if (frame >= shockFrame) {
      muktoJump = parabolicJump(frame, shockFrame, 28, 125);
      // Landing crouch squash for 10 frames after landing
      if (frame >= shockFrame + 28 && frame < shockFrame + 40) {
        muktoCrouch = interpolate(frame, [shockFrame + 28, shockFrame + 34, shockFrame + 40], [0, 0.7, 0]);
      }
      muktoArm = "shock";
      muktoExpr = "shocked";
    } else {
      muktoArm = "hold_cup";
      muktoExpr = "confused";
    }

    // Falling coffee mug with real gravity
    showMug = true;
    if (frame < shockFrame) {
      mugX = muktoX + 52;
      mugY = GROUND_Y - 175;
      mugRot = 0;
    } else {
      const t = (frame - shockFrame) / 30; // seconds
      const v0 = -360;
      const g = 1450;
      const rawY = GROUND_Y - 175 + v0 * t + 0.5 * g * t * t;
      mugX = muktoX + 52 + Math.min(130, (frame - shockFrame) * 3.8);
      mugY = Math.min(GROUND_Y - 18, rawY);
      mugRot = Math.min(95, (frame - shockFrame) * 5.5);
    }

    rumkyX = 1320;
    rumkyExpr = "happy";
    babyX = 1140;
    babyFacing = -1;
    babyExpr = "mischievous";
  } else if (beat === "rumky_points") {
    // Rumky walks smoothly toward Mukto, stops, and points to his forehead; Mukto slides glasses down!
    rumkyX = interpolate(frame, [0, 42], [1320, 1040], { extrapolateRight: "clamp" });
    rumkyWalking = frame < 42;
    rumkyArm = frame >= 42 ? "point" : "neutral";
    rumkyExpr = "happy";

    muktoX = 720;
    muktoFacing = 1;
    if (frame < 75) {
      muktoGlasses = "forehead";
      muktoArm = "confused" === muktoExpr ? "search" : "neutral";
      muktoExpr = "confused";
    } else {
      muktoArm = frame < 115 ? "reach_glasses" : "neutral";
      muktoGlasses = "sliding";
      muktoGlassesSlide = spring({
        frame: frame - 80,
        fps,
        config: { damping: 16, stiffness: 120 },
      });
      muktoExpr = "happy";
    }

    babyX = 1320;
    babyFacing = -1;
    babyExpr = "happy";
  } else if (beat === "peekaboo_play") {
    // Baby pops up smoothly from behind the sofa waving; parents smile warmly
    const pop = spring({
      frame: Math.max(0, frame - 15),
      fps,
      config: { damping: 14, stiffness: 110 },
    });
    babyX = 960;
    babyFeetY = interpolate(pop, [0, 1], [760, 645]);
    babyArm = "wave";
    babyExpr = "happy";

    muktoX = 560;
    muktoFacing = 1;
    muktoExpr = "happy";
    muktoGlasses = "eyes";

    rumkyX = 1360;
    rumkyFacing = -1;
    rumkyArm = "wave";
    rumkyExpr = "happy";
  } else if (beat === "family_hug") {
    // Mukto and Rumky walk to center, stop with planted feet, and hug Baby Girl
    muktoX = interpolate(frame, [0, 40], [660, 845], { extrapolateRight: "clamp" });
    muktoWalking = frame < 40;
    muktoFacing = 1;
    muktoCrouch = frame >= 40 ? 0.55 : 0;
    muktoArm = frame >= 40 ? "hug" : "neutral";
    muktoExpr = "loving";
    muktoGlasses = "eyes";

    rumkyX = interpolate(frame, [0, 40], [1260, 1075], { extrapolateRight: "clamp" });
    rumkyWalking = frame < 40;
    rumkyFacing = -1;
    rumkyArm = frame >= 40 ? "hug" : "neutral";
    rumkyExpr = "loving";

    babyX = 960;
    babyFacing = 1;
    babyArm = "wave";
    babyExpr = "happy";
  }

  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      <LivingRoomBackground frame={frame} />

      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Baby behind sofa in peekaboo scene */}
        {beat === "peekaboo_play" && (
          <IllustratedCharacter
            role="baby"
            x={babyX}
            feetY={babyFeetY}
            facing={babyFacing}
            armPose={babyArm}
            expression={babyExpr}
            frame={frame}
          />
        )}

        {/* Rumky */}
        <IllustratedCharacter
          role="rumky"
          x={rumkyX}
          feetY={GROUND_Y}
          facing={rumkyFacing}
          isWalking={rumkyWalking}
          armPose={rumkyArm}
          expression={rumkyExpr}
          frame={frame}
        />

        {/* Mukto */}
        <IllustratedCharacter
          role="mukto"
          x={muktoX}
          feetY={GROUND_Y}
          facing={muktoFacing}
          isWalking={muktoWalking}
          jumpHeight={muktoJump}
          crouch={muktoCrouch}
          armPose={muktoArm}
          expression={muktoExpr}
          glassesPos={muktoGlasses}
          glassesSlideProgress={muktoGlassesSlide}
          frame={frame}
        />

        {/* Baby in foreground for all other scenes */}
        {beat !== "peekaboo_play" && (
          <IllustratedCharacter
            role="baby"
            x={babyX}
            feetY={babyFeetY}
            facing={babyFacing}
            isWalking={babyWalking}
            walkSpeed={0.34}
            armPose={babyArm}
            expression={babyExpr}
            frame={frame}
          />
        )}

        {/* Colorful Bouncing Toy Ball */}
        {showBall && (
          <g transform={`translate(${ballX}, ${ballY}) rotate(${frame * 10})`}>
            <circle cx={0} cy={0} r={24} fill="#F59E0B" stroke={OUTLINE} strokeWidth={4} />
            <path d="M -20 0 Q 0 -16 20 0" fill="none" stroke="#FFFFFF" strokeWidth={4} />
            <path d="M -20 0 Q 0 16 20 0" fill="none" stroke="#EF4444" strokeWidth={4} />
          </g>
        )}

        {/* Falling Coffee Mug */}
        {showMug && (
          <g transform={`translate(${mugX}, ${mugY}) rotate(${mugRot})`}>
            <rect x={-16} y={-20} width={32} height={40} rx={6} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
            <path d="M 16 -8 C 30 -8 30 10 16 10" fill="none" stroke={OUTLINE} strokeWidth={4} />
          </g>
        )}

        {/* Comic Story Cues */}
        {beat === "search_glasses" && frame >= 45 && (
          <text
            x={muktoX - 10}
            y={GROUND_Y - 335}
            fontSize={64}
            fontWeight={900}
            fill="#0284C7"
            stroke="#FFFFFF"
            strokeWidth={2}
          >
            ?
          </text>
        )}

        {beat === "dramatic_shock" && frame >= 28 && (
          <text
            x={muktoX + 48}
            y={GROUND_Y - 340 - muktoJump * 0.5}
            fontSize={76}
            fontWeight={900}
            fill="#EF4444"
            stroke="#FFFFFF"
            strokeWidth={2}
          >
            !
          </text>
        )}

        {beat === "family_hug" && frame >= 40 && (
          <text
            x={960}
            y={GROUND_Y - 315 - ((frame - 40) % 45) * 1.2}
            fontSize={58}
            fill="#EC4899"
            textAnchor="middle"
          >
            ♥
          </text>
        )}
      </svg>

      {/* Crisp Bangla Subtitle Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 42,
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          color: "#FFFFFF",
          padding: "16px 38px",
          borderRadius: 16,
          fontFamily: "'Noto Sans Bengali', 'Lohit Bengali', sans-serif",
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.4,
          maxWidth: "86%",
          textAlign: "center",
          border: "2px solid rgba(255, 255, 255, 0.16)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.22)",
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
    <AbsoluteFill style={{ backgroundColor: "#FFF7ED" }}>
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
