#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const TIMELINE_PATH = path.join(ROOT, "src/compositions/RobotStory/timeline.json");
const OUT_DIR = path.join(ROOT, "out");
const STILLS_DIR = path.join(OUT_DIR, "stills");
const MAX_BYTES = 60 * 1024 * 1024;

// Remotion refuses concurrency > available cores (single-core boxes are common
// on CI/VPS). Clamp the spec's requested value to what this machine can honour.
const os = await import("node:os");
const CORES = Math.max(1, os.cpus()?.length ?? 1);
const CONCURRENCY = Math.max(1, Math.min(2, CORES));

const modeArg = process.argv.find((a) => a.startsWith("--mode="))?.split("=")[1] || "all";

function runRemotion(args) {
  execFileSync("npx", ["remotion", ...args], { stdio: "inherit" });
}

function main() {
  const timeline = JSON.parse(fs.readFileSync(TIMELINE_PATH, "utf-8"));
  fs.mkdirSync(STILLS_DIR, { recursive: true });
  const muteFlag = timeline.mode === "silent" ? ["--muted"] : [];

  if (modeArg === "stills" || modeArg === "all") {
    for (const scene of timeline.scenes) {
      const midFrame = Math.floor((scene.startFrame + scene.endFrame) / 2);
      const outPath = path.join(STILLS_DIR, `scene-${scene.id}.png`);
      console.log(`[render] Still scene ${scene.id} at frame ${midFrame}`);
      runRemotion(["still", "RobotStory", outPath, `--frame=${midFrame}`]);
    }
  }

  if (modeArg === "preview" || modeArg === "all") {
    const previewPath = path.join(OUT_DIR, "preview.mp4");
    const endFrame = Math.min(299, timeline.totalFrames - 1);
    console.log(`[render] 10s preview -> ${previewPath}`);
    runRemotion([
      "render",
      "RobotStory",
      previewPath,
      `--frames=0-${endFrame}`,
      "--codec=h264",
      "--crf=22",
      `--concurrency=${CONCURRENCY}`,
      ...muteFlag,
    ]);
  }

  if (modeArg === "full" || modeArg === "all") {
    const fullPath = path.join(OUT_DIR, "robot-story.mp4");
    const crfLevels = [20, 24, 28];
    for (const crf of crfLevels) {
      console.log(`[render] Full render (CRF ${crf}) -> ${fullPath}`);
      runRemotion([
        "render",
        "RobotStory",
        fullPath,
        "--codec=h264",
        `--crf=${crf}`,
        `--concurrency=${CONCURRENCY}`,
        ...muteFlag,
      ]);
      const size = fs.statSync(fullPath).size;
      console.log(`[render] Size: ${(size / (1024 * 1024)).toFixed(2)} MB`);
      if (size < MAX_BYTES) return;
      console.log(`[render] Exceeded 60 MB; retrying with higher CRF...`);
    }
    throw new Error("Rendered video still exceeds 60 MB at CRF 28.");
  }
}

main();
