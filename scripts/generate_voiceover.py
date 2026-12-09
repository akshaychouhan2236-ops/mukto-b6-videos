import json
import math
import os
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

STORY_PATH = Path("public/story.json")
AUDIO_DIR = Path("public/audio")

MODELS = [
    "eleven_v4",
    "eleven_v3",
    "eleven_multilingual_v2",
]
DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"
FPS = 30
SCENE_PAUSE_SEC = 0.45


def get_audio_duration(path: Path, fallback_sec: float = 6.0) -> float:
    try:
        out = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            stderr=subprocess.DEVNULL,
        ).decode("utf-8").strip()
        val = float(out)
        if val > 0.2:
            return val
    except Exception as exc:
        print(f"ffprobe failed for {path}: {exc}")
    return fallback_sec


def build_silent_mp3(target: Path, duration_sec: float = 5.0) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=mono",
            "-t",
            f"{duration_sec:.2f}",
            "-q:a",
            "4",
            str(target),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def synthesize_scene(text: str, target: Path, api_key: str, voice_id: str) -> None:
    if not api_key:
        build_silent_mp3(target, 5.5)
        return

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }

    for model_id in MODELS:
        payload = json.dumps({
            "text": text,
            "model_id": model_id,
            "voice_settings": {
                "stability": 0.48,
                "similarity_boost": 0.80,
                "style": 0.35,
                "use_speaker_boost": True,
            },
        }).encode("utf-8")

        req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                audio_bytes = resp.read()
                if audio_bytes and len(audio_bytes) > 500:
                    target.write_bytes(audio_bytes)
                    print(f"Synthesized {target.name} with {model_id} ({len(audio_bytes)} bytes)")
                    return
        except urllib.error.HTTPError as http_err:
            body = http_err.read().decode("utf-8", errors="ignore")
            print(f"[{target.name}] {model_id} HTTP {http_err.code}: {body[:160]}")
        except Exception as exc:
            print(f"[{target.name}] {model_id} error: {exc}")

    print(f"[{target.name}] All ElevenLabs models failed; writing silent fallback.")
    build_silent_mp3(target, 5.5)


def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    if not STORY_PATH.exists():
        raise FileNotFoundError(f"Missing {STORY_PATH}. Run scripts/generate_story.py first.")

    story = json.loads(STORY_PATH.read_text(encoding="utf-8"))
    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", "").strip() or DEFAULT_VOICE_ID

    total_frames = 0
    for idx, scene in enumerate(story.get("scenes", []), start=1):
        narration = scene.get("narration_bn", "").strip() or "মুক্তো, রুমকি আর ছোট্ট মেয়ের মজার গল্প।"
        filename = f"scene_{idx}.mp3"
        audio_path = AUDIO_DIR / filename

        synthesize_scene(narration, audio_path, api_key, voice_id)
        exact_sec = get_audio_duration(audio_path, fallback_sec=5.5)
        scene_sec = round(exact_sec + SCENE_PAUSE_SEC, 2)
        scene_frames = max(90, math.ceil(scene_sec * FPS))

        scene["audio_file"] = f"audio/{filename}"
        scene["audio_duration_sec"] = round(exact_sec, 2)
        scene["duration_sec"] = scene_sec
        scene["duration_frames"] = scene_frames
        total_frames += scene_frames

    story["fps"] = FPS
    story["total_frames"] = total_frames
    STORY_PATH.write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Synced {len(story['scenes'])} scenes -> total {total_frames} frames ({total_frames / FPS:.1f}s)")


if __name__ == "__main__":
    main()
