import json
import os
from pathlib import Path
from openai import OpenAI

OUTPUT_PATH = Path("public/story.json")

FALLBACK_STORY = {
    "title": "মুক্তোর ড্রামাটিক সকাল আর ছোট্ট মেয়ের কাণ্ড",
    "fps": 30,
    "total_frames": 1800,
    "scenes": [
        {
            "id": 1,
            "duration_sec": 10,
            "setting": "living_room",
            "camera": "follow_walk",
            "emotion": "dramatic",
            "mukto_action": "walk_dramatic",
            "rumky_action": "calm_smile",
            "baby_action": "crawl_play",
            "narration_bn": "সকাল হতেই মুক্তো ভাই একদম নাটকীয় ভঙ্গিতে হাঁটা শুরু করল, যেন আজ বিশাল কোনো অভিযান আছে!",
            "subtitle_bn": "সকাল হতেই মুক্তোর নাটকীয় হাঁটা শুরু!"
        },
        {
            "id": 2,
            "duration_sec": 10,
            "setting": "living_room",
            "camera": "zoom_in",
            "emotion": "mischievous",
            "mukto_action": "search_glasses",
            "rumky_action": "gentle_laugh",
            "baby_action": "waddle_run",
            "narration_bn": "চশমা খুঁজতে খুঁজতে মুক্তো যখন ব্যস্ত, ছোট্ট মেয়েটি তখন চুপিচুপি খেলনা নিয়ে দৌড় দিল!",
            "subtitle_bn": "চশমা খুঁজতে গিয়ে ছোট্ট মেয়ের দৌড়!"
        },
        {
            "id": 3,
            "duration_sec": 10,
            "setting": "garden",
            "camera": "pan_right",
            "emotion": "playful",
            "mukto_action": "chase_walk",
            "rumky_action": "stroll_wave",
            "baby_action": "waddle_run",
            "narration_bn": "বারান্দা পেরিয়ে উঠোনে যেতেই মুক্তো পিছু নিল, আর রুমকি মিষ্টি হেসে হাত নাড়তে নাড়তে এগিয়ে এল।",
            "subtitle_bn": "উঠোনে ধাওয়া আর রুমকির মিষ্টি হাসি!"
        },
        {
            "id": 4,
            "duration_sec": 10,
            "setting": "garden",
            "camera": "dramatic_shake",
            "emotion": "surprised",
            "mukto_action": "dramatic_gasp",
            "rumky_action": "calm_smile",
            "baby_action": "hop_joy",
            "narration_bn": "হঠাৎ ছোট্ট মেয়েটি এমন এক কাণ্ড ঘটাল যে মুক্তোর চশমা প্রায় নাকের ডগা থেকে পড়ে যাওয়ার জোগাড়!",
            "subtitle_bn": "ছোট্ট মেয়ের কাণ্ডে মুক্তোর চক্ষু চড়কগাছ!"
        },
        {
            "id": 5,
            "duration_sec": 10,
            "setting": "living_room",
            "camera": "wide",
            "emotion": "warm",
            "mukto_action": "walk_happy",
            "rumky_action": "stroll_wave",
            "baby_action": "hop_joy",
            "narration_bn": "রুমকির শান্ত আর মমতাময় হাসিতে পুরো ঘরের পরিবেশ মুহূর্তেই হালকা আর আনন্দে ভরে উঠল।",
            "subtitle_bn": "রুমকির মমতায় হাসিখুশি পরিবেশ!"
        },
        {
            "id": 6,
            "duration_sec": 10,
            "setting": "living_room",
            "camera": "zoom_in",
            "emotion": "loving",
            "mukto_action": "hug_pose",
            "rumky_action": "hug_pose",
            "baby_action": "hop_joy",
            "narration_bn": "দিনশেষে মুক্তো, রুমকি আর ছোট্ট মেয়ের এই খুনসুটি আর ভালোবাসাই পরিবারের সবচেয়ে বড় প্রাপ্তি।",
            "subtitle_bn": "খুনসুটি আর ভালোবাসায় ভরা পরিবার।"
        }
    ]
}


def generate_story() -> dict:
    api_key = os.getenv("RADIUM_API_KEY", "").strip()
    if not api_key:
        print("RADIUM_API_KEY not set; using fallback Bangla story.")
        return FALLBACK_STORY

    client = OpenAI(
        api_key=api_key,
        base_url="https://api.radium.cloud/v1",
    )

    prompt = """
Create a 6-scene 60-second (each scene 10 seconds, total 60 seconds) funny, warm Bangla family story in JSON format.
Characters:
- Mukto (মুক্তো): 27-year-old dad wearing glasses, dramatic, funny, deeply loving.
- Rumky (রুমকি): Sweet, calm, warm wife.
- Baby Girl (ছোট্ট মেয়ে): Cute 1.5-year-old daughter, playful and mischievous.

Return ONLY valid JSON with keys:
- "title": string (Bangla)
- "fps": 30
- "total_frames": 1800
- "scenes": array of 6 objects, each having:
  - "id": 1..6
  - "duration_sec": 10
  - "setting": one of "living_room" or "garden"
  - "camera": one of "follow_walk", "zoom_in", "pan_right", "dramatic_shake", "wide"
  - "emotion": one of "dramatic", "mischievous", "playful", "surprised", "warm", "loving"
  - "mukto_action": one of "walk_dramatic", "search_glasses", "chase_walk", "dramatic_gasp", "walk_happy", "hug_pose"
  - "rumky_action": one of "calm_smile", "gentle_laugh", "stroll_wave", "hug_pose"
  - "baby_action": one of "crawl_play", "waddle_run", "hop_joy"
  - "narration_bn": natural, expressive Bangla voiceover sentence (~12-18 Bangla words)
  - "subtitle_bn": short catchy Bangla caption (4-7 Bangla words)
"""

    try:
        response = client.chat.completions.create(
            model="hal-2.0",
            messages=[
                {
                    "role": "system",
                    "content": "You are a Bangla animated story director. Output valid JSON only."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.8,
        )
        raw = response.choices[0].message.content or ""
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            cleaned = "\n".join(
                line for line in lines if not line.strip().startswith("```")
            ).strip()
        data = json.loads(cleaned)
        if not isinstance(data.get("scenes"), list) or len(data["scenes"]) == 0:
            return FALLBACK_STORY
        data["fps"] = 30
        data["total_frames"] = 1800
        return data
    except Exception as exc:
        print(f"Radium Cloud generation failed ({exc}); using fallback story.")
        return FALLBACK_STORY


def main() -> None:
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    story = generate_story()
    OUTPUT_PATH.write_text(json.dumps(story, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH} with {len(story['scenes'])} scenes.")


if __name__ == "__main__":
    main()
