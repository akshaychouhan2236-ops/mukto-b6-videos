#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const FPS = 30;
const ROOT = process.cwd();
const SCRIPT_PATH = path.join(ROOT, "src/compositions/RobotStory/script.json");
const TIMELINE_PATH = path.join(ROOT, "src/compositions/RobotStory/timeline.json");
const AUDIO_BASE = path.join(ROOT, "public/audio/robot-story");
const CACHE_DIR = path.join(AUDIO_BASE, "cache");
const LINES_DIR = path.join(AUDIO_BASE, "lines");
const SFX_DIR = path.join(AUDIO_BASE, "sfx");

const VOICE_ENV_MAP = {
  NARRATOR: "VOICE_NARRATOR",
  RUMKY: "VOICE_RUMKY",
  RUSMY: "VOICE_RUSMY",
  RUHI: "VOICE_RUHI",
  MEHEK: "VOICE_MEHEK",
};

function hasVoiceMode() {
  if (!process.env.ELEVENLABS_API_KEY) return false;
  return Object.values(VOICE_ENV_MAP).every((k) => Boolean(process.env[k]?.trim()));
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function ffprobeDuration(filePath) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath],
    { encoding: "utf-8" }
  ).trim();
  const val = parseFloat(out);
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`Invalid audio duration for ${filePath}: ${out}`);
  }
  return val;
}

async function fetchElevenLabsLine(text, voiceId, rawPath) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.78,
        style: 0.25,
        use_speaker_boost: true,
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`ElevenLabs HTTP ${res.status} for voice synthesis`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(rawPath, buf);
}

function processVoiceAudio(rawPath, outPath) {
  // Strip leading/trailing silence and normalize to -14 LUFS
  execFileSync("ffmpeg", [
    "-y",
    "-i",
    rawPath,
    "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,areverse,loudnorm=I=-14:TP=-1.5:LRA=11",
    "-ar",
    "44100",
    "-b:a",
    "128k",
    outPath,
  ], { stdio: "ignore" });
}

function ensureProceduralSfx() {
  ensureDir(SFX_DIR);
  const specs = [
    { name: "rain.mp3", args: ["-f", "lavfi", "-i", "anoisesrc=d=20:c=pink:a=0.04", "-af", "lowpass=f=1200,highpass=f=200"] },
    { name: "bgm.mp3", args: ["-f", "lavfi", "-i", "sine=frequency=261.63:duration=140", "-af", "volume=0.03,lowpass=f=600"] },
    { name: "beep.mp3", args: ["-f", "lavfi", "-i", "sine=frequency=660:duration=0.18", "-af", "afade=t=in:d=0.02,afade=t=out:st=0.12:d=0.06,volume=0.25"] },
    { name: "bump.mp3", args: ["-f", "lavfi", "-i", "sine=frequency=110:duration=0.20", "-af", "afade=t=out:st=0.05:d=0.15,volume=0.35"] },
    { name: "chime.mp3", args: ["-f", "lavfi", "-i", "sine=frequency=880:duration=0.35", "-af", "afade=t=out:st=0.15:d=0.20,volume=0.22"] },
    { name: "pop.mp3", args: ["-f", "lavfi", "-i", "sine=frequency=520:duration=0.12", "-af", "afade=t=out:st=0.04:d=0.08,volume=0.22"] },
  ];
  for (const s of specs) {
    const target = path.join(SFX_DIR, s.name);
    if (!fs.existsSync(target)) {
      execFileSync("ffmpeg", ["-y", ...s.args, "-ar", "44100", "-b:a", "128k", target], { stdio: "ignore" });
    }
  }
}

function simulateMoves(grid, startPos, startFacing, moves, bump) {
  const dirs = ["right", "up", "left", "down"];
  const delta = { right: [1, 0], up: [0, 1], left: [-1, 0], down: [0, -1] };
  let [x, y] = startPos;
  let facing = startFacing;
  const steps = [];

  for (let i = 0; i < moves.length; i++) {
    const m = moves[i];
    const from = [x, y];
    const fromFacing = facing;
    let bumped = false;

    if (m === "L") {
      facing = dirs[(dirs.indexOf(facing) + 1) % 4];
    } else if (m === "R") {
      facing = dirs[(dirs.indexOf(facing) + 3) % 4];
    } else if (m === "F") {
      const [dx, dy] = delta[facing];
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= grid.cols || ny < 0 || ny >= grid.rows) {
        bumped = true;
      } else {
        x = nx;
        y = ny;
      }
    }
    if (bump && i === moves.length - 1) bumped = true;
    steps.push({ move: m, from, to: [x, y], fromFacing, toFacing: facing, bumped });
  }
  return { finalPos: [x, y], finalFacing: facing, steps };
}

function findNonOverlappingSfxStart(preferredSec, durationSec, voiceIntervals) {
  let start = preferredSec;
  for (let attempt = 0; attempt < 20; attempt++) {
    const end = start + durationSec;
    const conflict = voiceIntervals.find((v) => start < v.end && end > v.start);
    if (!conflict) return start;
    start = conflict.end + 0.04;
  }
  return null;
}

async function main() {
  const script = JSON.parse(fs.readFileSync(SCRIPT_PATH, "utf-8"));
  const mode = hasVoiceMode() ? "voice" : "silent";
  console.log(`[build-timeline] Mode detected: ${mode.toUpperCase()}`);

  if (mode === "voice") {
    ensureDir(CACHE_DIR);
    ensureDir(LINES_DIR);
    ensureProceduralSfx();
  }

  let cursorSec = script.title_dur;
  const timelineScenes = [];
  const allLines = [];
  const allEvents = [];
  const voiceIntervals = [];
  let lineCounter = 0;

  for (const scene of script.scenes) {
    const sceneStartSec = cursorSec;
    const sceneLines = [];
    let prevSpeaker = null;

    for (let i = 0; i < scene.lines.length; i++) {
      const line = scene.lines[i];
      lineCounter += 1;

      if (prevSpeaker && prevSpeaker !== line.speaker) {
        cursorSec += script.pause_between_speakers;
      }

      let durSec = line.dur;
      let audioFile = null;

      if (mode === "voice") {
        const voiceId = process.env[VOICE_ENV_MAP[line.speaker]];
        const hash = crypto.createHash("sha256").update(`${voiceId}:${line.text}`).digest("hex").slice(0, 16);
        const cachedRaw = path.join(CACHE_DIR, `${hash}.mp3`);
        const processed = path.join(LINES_DIR, `line_${String(lineCounter).padStart(2, "0")}.mp3`);

        if (!fs.existsSync(cachedRaw)) {
          await fetchElevenLabsLine(line.text, voiceId, cachedRaw);
        }
        processVoiceAudio(cachedRaw, processed);
        durSec = Number(ffprobeDuration(processed).toFixed(3));
        audioFile = `audio/robot-story/lines/${path.basename(processed)}`;
      }

      const startSec = Number(cursorSec.toFixed(3));
      const endSec = Number((cursorSec + durSec).toFixed(3));
      cursorSec = endSec;
      prevSpeaker = line.speaker;

      const lineObj = {
        index: lineCounter,
        sceneId: scene.id,
        sceneLineIndex: i + 1,
        speaker: line.speaker,
        tag: script.speakers[line.speaker].tag,
        color: script.speakers[line.speaker].color,
        text: line.text,
        startSec,
        endSec,
        startFrame: Math.round(startSec * FPS),
        endFrame: Math.round(endSec * FPS),
        audioFile,
      };
      sceneLines.push(lineObj);
      allLines.push(lineObj);
      if (mode === "voice") {
        voiceIntervals.push({ start: startSec, end: endSec });
      }
    }

    // Resolve events for this scene
    const resolvedEvents = [];
    for (const ev of scene.events || []) {
      const match = /^line:(\d+):(start|end)$/.exec(ev.at);
      if (!match) {
        throw new Error(`Invalid event.at "${ev.at}" in scene ${scene.id}`);
      }
      const lineNum = parseInt(match[1], 10);
      const edge = match[2];
      const targetLine = sceneLines[lineNum - 1];
      if (!targetLine) {
        throw new Error(`Event "${ev.at}" references missing line ${lineNum} in scene ${scene.id}`);
      }
      const atSec = edge === "start" ? targetLine.startSec : targetLine.endSec;
      const resolved = {
        ...ev,
        sceneId: scene.id,
        atSec,
        atFrame: Math.round(atSec * FPS),
        lineEndSec: targetLine.endSec,
        lineEndFrame: targetLine.endFrame,
      };

      if (ev.do === "run") {
        const sim = simulateMoves(script.grid, script.grid.start, script.grid.facing, ev.moves, Boolean(ev.bump));
        resolved.simulation = sim;
      }

      resolvedEvents.push(resolved);
      allEvents.push(resolved);
    }

    cursorSec = Number((cursorSec + (scene.pad || 1.0)).toFixed(3));
    const sceneEndSec = cursorSec;

    timelineScenes.push({
      id: scene.id,
      visual: scene.visual,
      startSec: sceneStartSec,
      endSec: sceneEndSec,
      startFrame: Math.round(sceneStartSec * FPS),
      endFrame: Math.round(sceneEndSec * FPS),
      lines: sceneLines,
      events: resolvedEvents,
    });
  }

  // Schedule SFX strictly in pauses (voice mode only)
  const sfxTracks = [];
  if (mode === "voice") {
    const sfxMap = {
      idle_beep: { file: "audio/robot-story/sfx/beep.mp3", dur: 0.18 },
      run: { file: "audio/robot-story/sfx/bump.mp3", dur: 0.20 },
      sparkle: { file: "audio/robot-story/sfx/chime.mp3", dur: 0.35 },
      badge: { file: "audio/robot-story/sfx/pop.mp3", dur: 0.12 },
    };

    for (const ev of allEvents) {
      if (ev.do === "run" && !ev.bump) continue;
      const spec = sfxMap[ev.do];
      if (!spec) continue;
      const preferred = ev.do === "run" ? ev.lineEndSec + 0.03 : ev.atSec;
      const safeStart = findNonOverlappingSfxStart(preferred, spec.dur, voiceIntervals);
      if (safeStart !== null && safeStart + spec.dur <= cursorSec) {
        sfxTracks.push({
          event: ev.do,
          file: spec.file,
          startSec: Number(safeStart.toFixed(3)),
          endSec: Number((safeStart + spec.dur).toFixed(3)),
          startFrame: Math.round(safeStart * FPS),
        });
      }
    }
  }

  const totalSec = Number(cursorSec.toFixed(3));
  const timeline = {
    title: script.title,
    fps: FPS,
    width: 1920,
    height: 1080,
    mode,
    titleDurSec: script.title_dur,
    titleFrames: Math.round(script.title_dur * FPS),
    totalSec,
    totalFrames: Math.ceil(totalSec * FPS),
    grid: script.grid,
    speakers: script.speakers,
    scenes: timelineScenes,
    lines: allLines,
    events: allEvents,
    voiceIntervals,
    sfxTracks,
    rainAudio: mode === "voice" ? "audio/robot-story/sfx/rain.mp3" : null,
    bgmAudio: mode === "voice" ? "audio/robot-story/sfx/bgm.mp3" : null,
  };

  fs.writeFileSync(TIMELINE_PATH, JSON.stringify(timeline, null, 2), "utf-8");
  console.log(`[build-timeline] Wrote ${TIMELINE_PATH} (${totalSec}s / ${timeline.totalFrames} frames, ${allLines.length} lines)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
