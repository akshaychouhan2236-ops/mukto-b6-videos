import json
import os
from pathlib import Path
from openai import OpenAI

OUTPUT_PATH = Path("public/story.json")

FALLBACK_STORY = {
    "title": "মুক্তোর চশমা রহস্য আর ছোট্ট মেয়ের কাণ্ড",
    "style": "B1_minimal_line_art",
    "fps": 30,
    "total_frames": 1800,
    "scenes": [
        {
            "id": 1,
            "acting_beat": "search_glasses",
            "prop": "glasses_on_head",
            "emotion": "dramatic",
            "narration_bn": "সকালবেলা ঘুম থেকে উঠেই মুক্তো হন্যে হয়ে সারা ঘরে নিজের চশমা খুঁজতে লাগল, অথচ চশমাটা তার কপালেই ছিল!",
            "subtitle_bn": "কপালে চশমা রেখেই মুক্তোর চশমা খোঁজা!"
        },
        {
            "id": 2,
            "acting_beat": "toy_steal",
            "prop": "toy_ball",
            "emotion": "mischievous",
            "narration_bn": "এই সুযোগে ছোট্ট মেয়েটি চুপিচুপি এসে বাবার চায়ের কাপের পাশ থেকে রঙিন বলটা নিয়ে খিলখিল করে পালিয়ে গেল।",
            "subtitle_bn": "ছোট্ট মেয়ের দুষ্টুমি আর বল নিয়ে দৌড়!"
        },
        {
            "id": 3,
            "acting_beat": "dramatic_shock",
            "prop": "coffee_mug",
            "emotion": "surprised",
            "narration_bn": "হঠাৎ পায়ের কাছে খেলনা দেখে মুক্তো এমন নাটকীয়ভাবে চমকে উঠল, যেন ঘরের ভেতর বাঘ ঢুকে পড়েছে!",
            "subtitle_bn": "খেলনা দেখে মুক্তোর নাটকীয় চিৎকার!"
        },
        {
            "id": 4,
            "acting_beat": "rumky_points",
            "prop": "tea_cup",
            "emotion": "warm",
            "narration_bn": "রুমকি শান্তভাবে হাসতে হাসতে আঙুল তুলে দেখিয়ে দিল, ওগো তোমার চশমা তো তোমার কপালের ওপরেই বসে আছে!",
            "subtitle_bn": "রুমকির মিষ্টি হাসি: চশমা তো কপালেই!"
        },
        {
            "id": 5,
            "acting_beat": "peekaboo_play",
            "prop": "couch_peek",
            "emotion": "playful",
            "narration_bn": "ততক্ষণে ছোট্ট মেয়েটি সোফার আড়াল থেকে উঁকি দিয়ে বাবার দিকে তাকিয়ে মিষ্টি করে হাততালি দিতে লাগল।",
            "subtitle_bn": "সোফার আড়াল থেকে ছোট্ট মেয়ের উঁকি!"
        },
        {
            "id": 6,
            "acting_beat": "family_hug",
            "prop": "hearts",
            "emotion": "loving",
            "narration_bn": "সব নাটক ভুলে মুক্তো হেসে ফেলল, আর রুমকি ও ছোট্ট মেয়েকে জড়িয়ে ধরে শুরু হলো তাদের সুন্দর সকাল।",
            "subtitle_bn": "হাসি আর ভালোবাসায় ভরা মিষ্টি সকাল।"
        }
    ]
}

VALID_BEATS = {
    "search_glasses",
    "toy_steal",
    "dramatic_shock",
    "rumky_points",
    "peekaboo_play",
    "family_hug",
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
Create a 6-scene funny, warm Bangla family story in JSON format for a B1 Minimal Line Art stickman video.
Characters:
- Mukto (মুক্তো): 27-year-old dad wearing glasses, dramatic, funny, deeply loving.
- Rumky (রুমকি): Sweet, calm, warm wife.
- Baby Girl (ছোট্ট মেয়ে): Cute 1.5-year-old daughter, playful and mischievous.

Return ONLY valid JSON with keys:
- "title": string (Bangla)
- "style": "B1_minimal_line_art"
- "fps": 30
- "scenes": array of 6 objects, each having:
  - "id": 1..6
  - "acting_beat": MUST use these exact 6 values in order or matching the story:
      "search_glasses", "toy_steal", "dramatic_shock", "rumky_points", "peekaboo_play", "family_hug"
  - "prop": one of "glasses_on_head", "toy_ball", "coffee_mug", "tea_cup", "couch_peek", "hearts"
  - "emotion": one of "dramatic", "mischievous", "surprised", "warm", "playful", "loving"
  - "narration_bn": natural, expressive Bangla voiceover sentence (14-20 Bangla words, clear and punchy)
  - "subtitle_bn": short catchy Bangla caption (5-8 Bangla words)
"""

    try:
        response = client.chat.completions.create(
            model="hal-2.0",
            messages=[
                {
                    "role": "system",
                    "content": "You are a Bangla stickman video director. Output valid JSON only.",
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.75,
        )
        raw = response.choices[0].message.content or ""
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            cleaned = "\n".join(
                line for line in lines if not line.strip().startswith("```")
            ).strip()
        data = json.loads(cleaned)
        scenes = data.get("scenes")
        if not isinstance(scenes, list) or len(scenes) != 6:
            return FALLBACK_STORY

        for idx, s in enumerate(scenes):
            if s.get("acting_beat") not in VALID_BEATS:
                s["acting_beat"] = FALLBACK_STORY["scenes"][idx]["acting_beat"]
            s["id"] = idx + 1

        data["fps"] = 30
        data["style"] = "B1_minimal_line_art"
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
