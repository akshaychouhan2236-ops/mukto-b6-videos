import json
import os
import requests
from openai import OpenAI


def main() -> None:
    client = OpenAI(
        api_key=os.environ["RADIUM_API_KEY"],
        base_url="https://api.radium.cloud/v1",
    )

    topic = os.environ.get(
        "STORY_TOPIC",
        "বাবার সিক্রেট মিশন — রুমকির দুপুরের ঘুমে ১.৫ বছরের মেয়েকে শান্ত রাখার মজার ও আবেগঘন গল্প",
    )

    prompt = (
        "তুমি একজন দক্ষ বাংলা অ্যানিমেশন স্ক্রিপ্ট রাইটার। নিচের মূল গল্পটি ঠিক রেখে "
        "(প্রয়োজনে সামান্য মজার ও আবেগঘন সংযোজন করে) প্রায় ১ মিনিটের (৬০ সেকেন্ড, "
        "প্রায় ৮৫০-৯৫০ অক্ষরের) একটি প্রাণবন্ত বাংলা ন্যারেশন ও সিন তালিকা তৈরি করো।\n\n"
        "মূল গল্প:\n"
        "- মুক্তো (২৭ বছর): চশমা পরা তরুণ বাবা, স্ত্রী ও মেয়েকে অসম্ভব ভালোবাসে, একটু ড্রামাটিক ও মজার।\n"
        "- রুমকি: মুক্তোর স্ত্রী, মিষ্টি, শান্ত ও ক্লান্ত; দুপুরের রোদে ঘুমিয়ে পড়েছে।\n"
        "- ছোট্ট মেয়ে (১.৫ বছর): ভীষণ কিউট, দুষ্টু ও চঞ্চল।\n"
        "- ঘটনা: দুপুরের ঘুমের সময় রুমকি ঘুমিয়ে পড়ে। মুক্তো চশমা ঠিক করে সিক্রেট এজেন্টের মতো "
        "মেয়েকে নিঃশব্দে সামলানোর মিশন নেয়। চুপচাপ খেলনা দিতে গিয়ে একের পর এক মজার কাণ্ড—চামচ পড়ে "
        "ঠং শব্দ, খিলখিল হাসি, মুক্তোর চশমা টেনে নেওয়া! মুক্তো ভাবে মিশন বুঝি ফেল করল, ঠিক তখনই "
        "ছোট্ট মেয়ে জড়িয়ে ধরে বাবার কাঁধে ঘুমিয়ে পড়ে, আর রুমকি হাসিমুখে তাকিয়ে থাকে।\n\n"
        f"গল্পের বিষয়/টপিক: {topic}\n\n"
        'শুধুমাত্র valid JSON রিটার্ন করো (কোনো ```json বা অতিরিক্ত লেখা ছাড়া):\n'
        "{\n"
        '  "title": "বাবার সিক্রেট মিশন",\n'
        '  "narration": "সম্পূর্ণ ১ মিনিটের প্রাণবন্ত বাংলা ন্যারেশন",\n'
        '  "scenes": [\n'
        '    {"durationSec": 12, "caption": "ছোট ও স্পষ্ট বাংলা সাবটাইটেল", "bubble": "মুক্তো বা মেয়ের ছোট মজার সংলাপ", "mood": "stealth"},\n'
        '    {"durationSec": 14, "caption": "দ্বিতীয় দৃশ্যের বাংলা সাবটাইটেল", "bubble": "মজার কাণ্ডের সংলাপ", "mood": "chaos"},\n'
        '    {"durationSec": 14, "caption": "তৃতীয় দৃশ্যের বাংলা সাবটাইটেল", "bubble": "চশমা নিয়ে মজার মুহূর্ত", "mood": "funny"},\n'
        '    {"durationSec": 20, "caption": "শেষ দৃশ্যের আবেগঘন ও মিষ্টি বাংলা সাবটাইটেল", "bubble": "মিশন কমপ্লিটেড ❤️", "mood": "wholesome"}\n'
        "  ]\n"
        "}\n"
        "মোট durationSec যেন ঠিক ৬০ হয়।"
    )

    res = client.chat.completions.create(
        model="hal-2.0",
        messages=[{"role": "user", "content": prompt}],
    )
    raw = (res.choices[0].message.content or "").strip()
    if raw.startswith("```"):
        lines = raw.splitlines()
        raw = "\n".join(lines[1:-1]).strip()

    data = json.loads(raw)
    if not isinstance(data.get("scenes"), list) or len(data["scenes"]) == 0:
        raise ValueError("Invalid scenes in model response")

    total_sec = sum(max(1, int(s.get("durationSec", 15))) for s in data["scenes"])
    if total_sec != 60:
        diff = 60 - total_sec
        data["scenes"][-1]["durationSec"] = max(
            5, int(data["scenes"][-1].get("durationSec", 15)) + diff
        )

    os.makedirs("public/audio", exist_ok=True)
    with open("public/story.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    el_key = os.environ["ELEVENLABS_API_KEY"]
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "").strip()

    if not voice_id:
        voices_resp = requests.get(
            "https://api.elevenlabs.io/v1/voices",
            headers={"xi-api-key": el_key},
            timeout=30,
        )
        voices_resp.raise_for_status()
        voices = voices_resp.json().get("voices", [])
        bn_voice = next(
            (
                v
                for v in voices
                if "bengali" in str(v.get("labels", {})).lower()
                or "bangla" in str(v.get("labels", {})).lower()
                or "bengali" in str(v.get("name", "")).lower()
                or "bangla" in str(v.get("name", "")).lower()
            ),
            None,
        )
        chosen = bn_voice or (voices[0] if voices else None)
        if not chosen:
            raise RuntimeError("No voice found in ElevenLabs account")
        voice_id = chosen["voice_id"]
        print(f"Selected ElevenLabs voice: {chosen.get('name')} ({voice_id})")

    tts_url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    headers = {
        "xi-api-key": el_key,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg",
    }

    for model_id in ["eleven_v4", "eleven_v3", "eleven_multilingual_v2"]:
        payload = {
            "text": data["narration"],
            "model_id": model_id,
            "voice_settings": {
                "stability": 0.42,
                "similarity_boost": 0.78,
                "style": 0.35,
                "use_speaker_boost": True,
            },
        }
        tts_resp = requests.post(tts_url, headers=headers, json=payload, timeout=90)
        if tts_resp.status_code == 200 and len(tts_resp.content) > 500:
            with open("public/audio/narration.mp3", "wb") as f:
                f.write(tts_resp.content)
            print(f"Generated Bangla voiceover using ElevenLabs model: {model_id}")
            break
        print(f"Model {model_id} returned {tts_resp.status_code}: {tts_resp.text[:200]}")
    else:
        raise RuntimeError("ElevenLabs TTS failed across models")


if __name__ == "__main__":
    main()
