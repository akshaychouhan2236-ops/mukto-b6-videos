import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/NotoSansBengali";

import type { TimelineData, TimelineEvent, TimelineScene } from "./types";
import { LivingRoom } from "./components/LivingRoom";
import { Character } from "./components/Character";
import { Grid } from "./components/Grid";
import { Robot, robotPositionAtStep, type RobotMood } from "./components/Robot";
import { Cupcake } from "./components/Cupcake";
import { CodePanel } from "./components/CodePanel";
import { Captions } from "./components/Captions";
import { TitleCard } from "./components/TitleCard";
import { ConceptBadges, type BadgeSpec } from "./components/ConceptBadges";

import timelineJson from "./timeline.json";

const timeline = timelineJson as unknown as TimelineData;

loadFont();

/** Layout geometry (1920x1080). */
const GRID_AREA = { x: 250, y: 400, width: 950, height: 570 };
const FULL_LEFT = 0;
const NARROW_LEFT = 1190;
const CODE_PANEL_X = 1210;
const CODE_PANEL_Y = 120;
const CODE_PANEL_W = 680;
const CODE_PANEL_H = 840;

const STEP_DURATION_FRAMES = Math.round(0.45 * 30); // 0.45s per cell per spec

function findScene(frame: number, scenes: TimelineScene[]): TimelineScene | null {
  for (const s of scenes) if (frame >= s.startFrame && frame < s.endFrame) return s;
  return scenes.length ? scenes[scenes.length - 1] : null;
}

function eventAt(events: TimelineEvent[], sceneId: number, action: string): TimelineEvent | undefined {
  return events.find((e) => e.sceneId === sceneId && e.do === action);
}

/** Latest code listing / status state up to the current frame. */
function codeStateUpTo(events: TimelineEvent[], frame: number) {
  let lines: string[] | null = null;
  let status: "idle" | "bug" | "fix" | "loop" = "idle";
  let bugLines: number[] = [];
  let label: string | undefined;
  for (const e of events) {
    if (e.atFrame > frame) continue;
    if (e.do === "code" && e.lines) lines = e.lines as string[];
    if (e.do === "loop_refactor" && e.lines) {
      lines = e.lines as string[];
      status = "loop";
    }
    if (e.do === "bug") {
      status = "bug";
      bugLines = (e.lines as number[]) ?? [];
      label = e.label;
    }
    if (e.do === "fix") {
      status = "fix";
      label = e.label;
    }
  }
  return { lines, status, bugLines, label };
}

/** Robot playback: current step index + progress within that step. */
function robotPlayback(events: TimelineEvent[], frame: number) {
  const runEvents = events
    .filter((e) => e.do === "run" && e.simulation)
    .sort((a, b) => (a.atFrame ?? 0) - (b.atFrame ?? 0));
  // pick the most recent run event that has started
  let active: TimelineEvent | undefined;
  for (const r of runEvents) if (frame >= r.atFrame) active = r;
  if (!active?.simulation) return null;

  const elapsed = frame - active.atFrame;
  const rawIndex = elapsed / STEP_DURATION_FRAMES;
  const stepIndex = Math.min(Math.floor(rawIndex), active.simulation.steps.length - 1);
  const progress = rawIndex - stepIndex;
  const step = active.simulation.steps[stepIndex];
  const mood: RobotMood = step.bumped && progress > 0.6 ? "bump" : step.move === "F" ? "move" : "turn";
  const facingDeg = { right: 0, up: -90, left: 180, down: 90 }[step.toFacing as "right" | "up" | "left" | "down"] ?? 0;
  const showBang = Boolean(step.bumped) && progress > 0.55 && progress < 1;
  return { simulation: active.simulation, stepIndex, progress, mood, facingDeg, showBang };
}

export const RobotStory: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const scene = useMemo(() => findScene(frame, timeline.scenes), [frame]);
  const activeLine = useMemo(
    () => timeline.lines.find((l) => frame >= l.startFrame && frame < l.endFrame) ?? null,
    [frame]
  );

  // ---- code panel open/close with spring ----
  const codeEvent = timeline.events.find((e) => e.do === "code" && e.sceneId === 3);
  const scene4End = timeline.scenes.find((s) => s.id === 4)?.endFrame ?? timeline.totalFrames;
  const panelOpen = Boolean(codeEvent && frame >= codeEvent.atFrame && frame < scene4End);
  const panelSpring = interpolate(
    frame,
    codeEvent ? [codeEvent.atFrame, codeEvent.atFrame + 18] : [0, 0],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const panelProgress = panelOpen ? panelSpring : 0;

  const leftWidth = interpolate(panelProgress, [0, 1], [FULL_LEFT, NARROW_LEFT]);

  // ---- gentle camera drift (1.0 -> 1.03) ----
  const camScale = interpolate(
    Math.sin(frame * 0.008),
    [-1, 1],
    [1.0, 1.03]
  );

  // ---- badges ----
  const badgeSpecs: BadgeSpec[] = timeline.events
    .filter((e) => e.do === "badge")
    .map((e) => ({ label: e.label ?? "", icon: (e.icon ?? "stairs") as BadgeSpec["icon"], atFrame: e.atFrame }));

  const recapEvent = timeline.events.find((e) => e.do === "recap");
  const isRecap = Boolean(recapEvent && frame >= recapEvent.atFrame);

  // ---- character roster per scene ----
  const isRaining = (scene?.id ?? 1) === 1 || (scene?.id ?? 1) === 2 || (scene?.id ?? 1) === 3 || (scene?.id ?? 1) === 4 || (scene?.id ?? 1) === 5;
  const isGoldenHour = (scene?.id ?? 1) === 6;

  const charactersForScene = (id: number) => {
    switch (id) {
      case 1:
        return [
          { name: "RUSMY" as const, x: 700, y: 760, pose: "idle" as const },
          { name: "RUMKY" as const, x: 900, y: 780, pose: "idle" as const },
          { name: "MEHEK" as const, x: 520, y: 780, pose: "point" as const },
          { name: "RUHI" as const, x: 1080, y: 790, pose: "idle" as const },
        ];
      case 2:
        return [
          { name: "RUSMY" as const, x: 300, y: 700, pose: "point" as const },
          { name: "RUHI" as const, x: 480, y: 720, pose: "idle" as const },
        ];
      case 3:
      case 4:
        return [
          { name: "RUHI" as const, x: 300, y: 700, pose: "point" as const },
          { name: "RUSMY" as const, x: 620, y: 720, pose: "idle" as const },
          { name: "MEHEK" as const, x: 820, y: 730, pose: "idle" as const },
        ];
      case 5:
        return [
          { name: "MEHEK" as const, x: 620, y: 740, pose: "clap" as const },
          { name: "RUMKY" as const, x: 460, y: 720, pose: "idle" as const },
          { name: "RUSMY" as const, x: 300, y: 710, pose: "idle" as const },
        ];
      case 6:
        return [
          { name: "RUMKY" as const, x: 500, y: 780, pose: "hug" as const },
          { name: "MEHEK" as const, x: 340, y: 800, pose: "idle" as const },
          { name: "RUHI" as const, x: 660, y: 790, pose: "jump" as const },
          { name: "RUSMY" as const, x: 830, y: 780, pose: "clap" as const },
        ];
      default:
        return [];
    }
  };

  const cellCentre = (g: [number, number]) => {
    const cellW = GRID_AREA.width / timeline.grid.cols;
    const cellH = GRID_AREA.height / timeline.grid.rows;
    return {
      x: GRID_AREA.x + g[0] * cellW + cellW / 2,
      y: GRID_AREA.y + GRID_AREA.height - g[1] * cellH - cellH / 2,
    };
  };

  const playback = useMemo(() => robotPlayback(timeline.events, frame), [frame]);
  const robotSize = GRID_AREA.height / timeline.grid.rows * 0.62;

  const robotPos = (() => {
    if (playback) {
      return robotPositionAtStep(playback.simulation, playback.stepIndex, playback.progress, cellCentre);
    }
    const start = cellCentre(timeline.grid.start);
    return start;
  })();

  const showRobot = (scene?.id ?? 1) >= 2;
  const showGrid = (scene?.id ?? 1) >= 2;
  const sparkleEvent = timeline.events.find((e) => e.do === "sparkle");
  const sparkleActive = Boolean(sparkleEvent && frame >= sparkleEvent.atFrame && frame < (sparkleEvent.atFrame + 90));

  const codeState = codeStateUpTo(timeline.events, frame);
  const activeCodeLine = (() => {
    if (!playback || codeState.status === "loop") return null;
    return Math.min(playback.stepIndex, (codeState.lines?.length ?? 1) - 1);
  })();

  // explicit mood resolution: run playback wins, else scene-scripted actions
  const scriptedMood = (() => {
    const sid = scene?.id ?? 1;
    const shrug = eventAt(timeline.events, sid, "shrug");
    if (sid === 2 && shrug && frame >= shrug.atFrame) return "shrug" as RobotMood;
    const dance = eventAt(timeline.events, 5, "dance");
    if (sid === 5 && dance && frame >= dance.atFrame) return "dance" as RobotMood;
    return "idle" as RobotMood;
  })();
  const robotMood: RobotMood = playback?.mood ?? scriptedMood;

  // typewriter progress since the code panel appeared
  const typeProgress = codeEvent ? interpolate(frame, [codeEvent.atFrame, codeEvent.atFrame + 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;

  return (
    <AbsoluteFill style={{ background: "#F5F1E8", fontFamily: "Noto Sans Bengali, sans-serif" }}>

      {/* ---- VOICE MODE AUDIO ---- */}
      {timeline.mode === "voice" && (
        <>
          {timeline.lines.map((l, i) =>
            l.audioFile ? (
              <Sequence key={i} from={l.startFrame} durationInFrames={Math.max(1, l.endFrame - l.startFrame)}>
                <Audio src={staticFile(l.audioFile)} />
              </Sequence>
            ) : null
          )}
          {timeline.rainAudio && (
            <Sequence from={timeline.scenes[0]?.startFrame ?? 0} durationInFrames={timeline.scenes[0]?.endFrame ?? 0}>
              <Audio src={staticFile(timeline.rainAudio)} volume={0.08} />
            </Sequence>
          )}
          {timeline.bgmAudio && (
            <Audio
              src={staticFile(timeline.bgmAudio)}
              volume={(f) => {
                const sec = f / fps;
                const speaking = timeline.voiceIntervals.some((v) => sec >= v.start && sec <= v.end);
                return speaking ? 0.04 : 0.1;
              }}
            />
          )}
          {timeline.sfxTracks.map((s, i) => (
            <Sequence key={`sfx${i}`} from={s.startFrame} durationInFrames={Math.max(1, Math.round((s.endSec - s.startSec) * fps))}>
              <Audio src={staticFile(s.file)} />
            </Sequence>
          ))}
        </>
      )}

      {/* ---- gentle camera drift (1.0 -> 1.03), pivot at centre ---- */}
      <AbsoluteFill
        style={{
          transform: `scale(${camScale})`,
          transformOrigin: "center center",
          opacity: frame < timeline.titleFrames ? 0 : 1,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <LivingRoom isRaining={isRaining} isGoldenHour={isGoldenHour} frame={frame} />

            {showGrid && <Grid grid={timeline.grid} area={GRID_AREA} simulation={playback?.simulation} activeStepIndex={playback?.stepIndex ?? -1} frame={frame} />}

            {showRobot && (
              <Robot
                x={robotPos.x}
                y={robotPos.y}
                size={robotSize}
                frame={frame}
                mood={robotMood}
                facing={playback?.facingDeg ?? 0}
                showBang={playback?.showBang}
              />
            )}

            {showGrid && (
              <Cupcake
                x={cellCentre(timeline.grid.goal).x}
                y={cellCentre(timeline.grid.goal).y}
                size={robotSize * 0.9}
                frame={frame}
                sparkleActive={sparkleActive}
              />
            )}

            {charactersForScene(scene?.id ?? 1).map((c, i) => (
              <Character
                key={i}
                name={c.name}
                pose={c.pose}
                isTalking={activeLine?.speaker === c.name}
                x={c.x}
                y={c.y}
                frame={frame}
              />
            ))}
          </svg>
      </AbsoluteFill>

      {/* ---- CODE PANEL (right side, spring slide) ---- */}
      {panelProgress > 0.01 && codeState.lines && (
        <div
          style={{
            position: "absolute",
            left: CODE_PANEL_X,
            top: CODE_PANEL_Y,
            width: CODE_PANEL_W,
            height: CODE_PANEL_H,
            transform: `translateX(${(1 - panelProgress) * 760}px)`,
            opacity: panelProgress,
          }}
        >
          <svg width={CODE_PANEL_W} height={CODE_PANEL_H} viewBox={`0 0 ${CODE_PANEL_W} ${CODE_PANEL_H}`}>
            <CodePanel
              visible
              lines={codeState.lines}
              activeLineIndex={activeCodeLine}
              status={codeState.status}
              bugLines={codeState.bugLines}
              label={codeState.label}
              typeProgress={typeProgress}
              width={CODE_PANEL_W}
              height={CODE_PANEL_H}
              frame={frame}
            />
          </svg>
        </div>
      )}

      <ConceptBadges badges={badgeSpecs} recap={isRecap} recapFrame={recapEvent?.atFrame ?? 0} />
      <Captions line={activeLine} frame={frame} />

      {/* Title card sits ON TOP of the scene for the first `titleFrames` */}
      {frame < timeline.titleFrames && (
        <TitleCard title={timeline.title} durationInFrames={timeline.titleFrames} />
      )}
    </AbsoluteFill>
  );
};

export default RobotStory;
