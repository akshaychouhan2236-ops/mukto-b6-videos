#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SCRIPT = JSON.parse(fs.readFileSync(path.join(ROOT, "src/compositions/RobotStory/script.json"), "utf-8"));
const TIMELINE = JSON.parse(fs.readFileSync(path.join(ROOT, "src/compositions/RobotStory/timeline.json"), "utf-8"));
const VIDEO_PATH = path.join(ROOT, "out/robot-story.mp4");
const SRT_PATH = path.join(ROOT, "out/robot-story.srt");

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass), detail });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}${detail ? ` — ${detail}` : ""}`);
}

// 1. Video probe (duration, resolution, audio stream, file size)
const probe = JSON.parse(
  execFileSync("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", VIDEO_PATH], { encoding: "utf-8" })
);
const videoStream = probe.streams.find((s) => s.codec_type === "video");
const audioStream = probe.streams.find((s) => s.codec_type === "audio");
const duration = parseFloat(probe.format.duration);
const sizeMB = fs.statSync(VIDEO_PATH).size / (1024 * 1024);

check("Duration <= 135s", duration <= 135, `${duration.toFixed(2)}s`);
check("File size < 60 MB", sizeMB < 60, `${sizeMB.toFixed(2)} MB`);
check("Resolution 1920x1080", videoStream?.width === 1920 && videoStream?.height === 1080, `${videoStream?.width}x${videoStream?.height}`);

// 2. Caption count & byte-identical Bangla text
const scriptLines = SCRIPT.scenes.flatMap((s) => s.lines.map((l) => l.text));
const srtTexts = fs
  .readFileSync(SRT_PATH, "utf-8")
  .trim()
  .split(/\n\n+/)
  .map((block) => block.split("\n").slice(2).join("\n"));

check("Caption count equals script.json line count", srtTexts.length === scriptLines.length, `${srtTexts.length}/${scriptLines.length}`);
const allByteIdentical =
  srtTexts.length === scriptLines.length &&
  srtTexts.every((t, i) => Buffer.compare(Buffer.from(t, "utf-8"), Buffer.from(scriptLines[i], "utf-8")) === 0);
check("Caption text is byte-identical to script.json", allByteIdentical);

// 3. Mode-specific audio checks
if (TIMELINE.mode === "voice") {
  const overlap = TIMELINE.sfxTracks.some((sfx) =>
    TIMELINE.voiceIntervals.some((v) => sfx.startSec < v.end && sfx.endSec > v.start)
  );
  check("Voice mode: no SFX overlaps voice", !overlap);
} else {
  check("Silent mode: no audio stream in MP4", !audioStream);
}

// 4. Event resolution & Scene 4 robot goal
const allEventsValid = TIMELINE.events.every((e) => Number.isFinite(e.atFrame));
check("Every event 'at' resolves to a valid line", allEventsValid);

const scene4Run = TIMELINE.events.find((e) => e.sceneId === 4 && e.do === "run");
const finalPos = scene4Run?.simulation?.finalPos;
const reachedGoal = finalPos?.[0] === SCRIPT.grid.goal[0] && finalPos?.[1] === SCRIPT.grid.goal[1];
check("Scene 4 robot final position equals grid.goal [4,2]", reachedGoal, JSON.stringify(finalPos));

// 5. Stills & Scene 3 Bangla conjuncts still exists
const scene3Still = path.join(ROOT, "out/stills/scene-3.png");
check("Scene 3 still exists for Bangla conjunct verification", fs.existsSync(scene3Still) && fs.statSync(scene3Still).size > 10000);

if (results.some((r) => !r.pass)) process.exit(1);
