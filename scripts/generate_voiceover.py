import json
import os
import subprocess
from pathlib import Path
import urllib.request
import urllib.error

STORY_PATH = Path("public/story.json")
AUDIO_PATH = Path("public/audio/narration.mp3")

MODELS = [
    "eleven_v4",
    "eleven_v3",
    "eleven_multilingual_v2",
]
DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"


def build_silent_mp3(target: Path, duration_sec: int = 60) -> None:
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
            str(duration_sec),
            "-q:a",
            "4",
            str(target),
        ],
        check=True,
    )


def main() -> None:
    AUDIO_PATH.parent.mkdir(parents=True, exist_ok=True)

    narration_text = ""
    if STORY_PATH.exists():
        story = json.loads(STORY_PATH.read_text(encoding="utf-8"))
        parts = [
            s.get("narration_bn", "").strip()
            for s in story.get("scenes", [])
            if s.get("narration_bn", "").strip()
        ]
        narration_text = " ... ".join(parts)

    if not narration_text:
        narration_text = "মুক্তো, রুমকি আর ছোট্ট মেয়ের মজার ও ভালোবাসায় ভরা একটি সুন্দর সকাল।"

    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", "").strip() or DEFAULT_VOICE_ID

    if not api_key:
        print("ELEVENLABS_API_KEY not found; generating silent fallback MP3.")
        build_silent_mp3(AUDIO_PATH, 60)
        return

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    headers = {
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }

    for model_id in MODELS:
        payload = json.dumps({
            "text": narration_text,
            "model_id": model_id,
            "voice_settings": {
                "stability": 0.45,
                "similarity_boost": 0.8,
                "style": 0.35,
                "use_speaker_boost": True,
            },
        }).encode("utf-8")

        req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                audio_bytes = resp.read()
                if audio_bytes and len(audio_bytes) > 500:
                    AUDIO_PATH.write_bytes(audio_bytes)
                    print(f"Generated Bangla voiceover using model: {model_id} -> {AUDIO_PATH}")
                    return
        except urllib.error.HTTPError as http_err:
            body = http_err.read().decode("utf-8", errors="ignore")
            print(f"Model {model_id} failed with HTTP {http_err.code}: {body[:200]}")
        except Exception as exc:
            print(f"Model {model_id} failed: {exc}")

    print("All ElevenLabs models failed; generating silent fallback MP3.")
    build_silent_mp3(AUDIO_PATH, 60)


if __name__ == "__main__":
    main()
