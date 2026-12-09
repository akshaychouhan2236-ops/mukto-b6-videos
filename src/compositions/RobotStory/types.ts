export type SpeakerName = "NARRATOR" | "RUMKY" | "RUSMY" | "RUHI" | "MEHEK";

export interface SpeakerInfo {
  tag: string;
  color: string;
}

export interface GridSpec {
  cols: number;
  rows: number;
  start: [number, number];
  facing: string;
  goal: [number, number];
}

export interface TimelineLine {
  index: number;
  sceneId: number;
  sceneLineIndex: number;
  speaker: SpeakerName;
  tag: string;
  color: string;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  audioFile: string | null;
}

export interface RobotStep {
  move: "F" | "L" | "R";
  from: [number, number];
  to: [number, number];
  fromFacing: string;
  toFacing: string;
  bumped: boolean;
}

export interface RobotSimulation {
  finalPos: [number, number];
  finalFacing: string;
  steps: RobotStep[];
}

export interface TimelineEvent {
  at: string;
  do: string;
  label?: string;
  icon?: string;
  lines?: (string | number)[];
  moves?: string[];
  bump?: boolean;
  sceneId: number;
  atSec: number;
  atFrame: number;
  lineEndSec: number;
  lineEndFrame: number;
  simulation?: RobotSimulation;
}

export interface TimelineScene {
  id: number;
  visual: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  lines: TimelineLine[];
  events: TimelineEvent[];
}

export interface VoiceInterval {
  start: number;
  end: number;
}

export interface SfxTrack {
  event: string;
  file: string;
  startSec: number;
  endSec: number;
  startFrame: number;
}

export interface TimelineData {
  title: string;
  fps: number;
  width: number;
  height: number;
  mode: "voice" | "silent";
  titleDurSec: number;
  titleFrames: number;
  totalSec: number;
  totalFrames: number;
  grid: GridSpec;
  speakers: Record<SpeakerName, SpeakerInfo>;
  scenes: TimelineScene[];
  lines: TimelineLine[];
  events: TimelineEvent[];
  voiceIntervals: VoiceInterval[];
  sfxTracks: SfxTrack[];
  rainAudio: string | null;
  bgmAudio: string | null;
}
