#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TIMELINE_PATH = path.join(ROOT, "src/compositions/RobotStory/timeline.json");
const OUT_DIR = path.join(ROOT, "out");
const SRT_PATH = path.join(OUT_DIR, "robot-story.srt");
const TXT_PATH = path.join(OUT_DIR, "script.txt");

function formatSrtTime(sec) {
  const msTotal = Math.round(sec * 1000);
  const ms = msTotal % 1000;
  const sTotal = Math.floor(msTotal / 1000);
  const s = sTotal % 60;
  const mTotal = Math.floor(sTotal / 60);
  const m = mTotal % 60;
  const h = Math.floor(mTotal / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

function main() {
  const timeline = JSON.parse(fs.readFileSync(TIMELINE_PATH, "utf-8"));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const srtBlocks = [];
  const txtLines = [];

  for (let i = 0; i < timeline.lines.length; i++) {
    const line = timeline.lines[i];
    srtBlocks.push(
      `${i + 1}\n${formatSrtTime(line.startSec)} --> ${formatSrtTime(line.endSec)}\n${line.text}\n`
    );
    txtLines.push(`${line.tag}: ${line.text}`);
  }

  fs.writeFileSync(SRT_PATH, srtBlocks.join("\n"), "utf-8");
  fs.writeFileSync(TXT_PATH, txtLines.join("\n") + "\n", "utf-8");
  console.log(`[generate-captions] Wrote ${SRT_PATH} (${timeline.lines.length} entries) and ${TXT_PATH}`);
}

main();
