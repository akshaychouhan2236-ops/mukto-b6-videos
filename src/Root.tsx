import React from "react";
import { Composition, staticFile } from "remotion";
import { B6StoryVideo, StoryData } from "./B6StoryVideo";

export const DEFAULT_STORY: StoryData = {
  title: "মুক্তোর ড্রামাটিক সকাল আর ছোট্ট মেয়ের কাণ্ড",
  fps: 30,
  total_frames: 1800,
  scenes: [
    {
      id: 1,
      duration_sec: 10,
      setting: "living_room",
      camera: "follow_walk",
      emotion: "dramatic",
      mukto_action: "walk_dramatic",
      rumky_action: "calm_smile",
      baby_action: "crawl_play",
      narration_bn: "সকাল হতেই মুক্তো ভাই একদম নাটকীয় ভঙ্গিতে হাঁটা শুরু করল, যেন আজ বিশাল কোনো অভিযান আছে!",
      subtitle_bn: "সকাল হতেই মুক্তোর নাটকীয় হাঁটা শুরু!",
    },
    {
      id: 2,
      duration_sec: 10,
      setting: "living_room",
      camera: "zoom_in",
      emotion: "mischievous",
      mukto_action: "search_glasses",
      rumky_action: "gentle_laugh",
      baby_action: "waddle_run",
      narration_bn: "চশমা খুঁজতে খুঁজতে মুক্তো যখন ব্যস্ত, ছোট্ট মেয়েটি তখন চুপিচুপি খেলনা নিয়ে দৌড় দিল!",
      subtitle_bn: "চশমা খুঁজতে গিয়ে ছোট্ট মেয়ের দৌড়!",
    },
    {
      id: 3,
      duration_sec: 10,
      setting: "garden",
      camera: "pan_right",
      emotion: "playful",
      mukto_action: "chase_walk",
      rumky_action: "stroll_wave",
      baby_action: "waddle_run",
      narration_bn: "বারান্দা পেরিয়ে উঠোনে যেতেই মুক্তো পিছু নিল, আর রুমকি মিষ্টি হেসে হাত নাড়তে নাড়তে এগিয়ে এল।",
      subtitle_bn: "উঠোনে ধাওয়া আর রুমকির মিষ্টি হাসি!",
    },
    {
      id: 4,
      duration_sec: 10,
      setting: "garden",
      camera: "dramatic_shake",
      emotion: "surprised",
      mukto_action: "dramatic_gasp",
      rumky_action: "calm_smile",
      baby_action: "hop_joy",
      narration_bn: "হঠাৎ ছোট্ট মেয়েটি এমন এক কাণ্ড ঘটাল যে মুক্তোর চশমা প্রায় নাকের ডগা থেকে পড়ে যাওয়ার জোগাড়!",
      subtitle_bn: "ছোট্ট মেয়ের কাণ্ডে মুক্তোর চক্ষু চড়কগাছ!",
    },
    {
      id: 5,
      duration_sec: 10,
      setting: "living_room",
      camera: "wide",
      emotion: "warm",
      mukto_action: "walk_happy",
      rumky_action: "stroll_wave",
      baby_action: "hop_joy",
      narration_bn: "রুমকির শান্ত আর মমতাময় হাসিতে পুরো ঘরের পরিবেশ মুহূর্তেই হালকা আর আনন্দে ভরে উঠল।",
      subtitle_bn: "রুমকির মমতায় হাসিখুশি পরিবেশ!",
    },
    {
      id: 6,
      duration_sec: 10,
      setting: "living_room",
      camera: "zoom_in",
      emotion: "loving",
      mukto_action: "hug_pose",
      rumky_action: "hug_pose",
      baby_action: "hop_joy",
      narration_bn: "দিনশেষে মুক্তো, রুমকি আর ছোট্ট মেয়ের এই খুনসুটি আর ভালোবাসাই পরিবারের সবচেয়ে বড় প্রাপ্তি।",
      subtitle_bn: "খুনসুটি আর ভালোবাসায় ভরা পরিবার।",
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="B6StoryVideo"
        component={B6StoryVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          story: DEFAULT_STORY,
          audioSrc: staticFile("audio/narration.mp3"),
        }}
        calculateMetadata={async ({ props }) => {
          try {
            const res = await fetch(staticFile("story.json"));
            if (res.ok) {
              const loaded = (await res.json()) as StoryData;
              if (loaded?.scenes?.length) {
                return {
                  durationInFrames: loaded.total_frames || 1800,
                  fps: loaded.fps || 30,
                  props: {
                    ...props,
                    story: loaded,
                    audioSrc: staticFile("audio/narration.mp3"),
                  },
                };
              }
            }
          } catch {
            // Keep default props if fetch fails during static bundle evaluation
          }
          return {
            durationInFrames: 1800,
            fps: 30,
            props: {
              ...props,
              audioSrc: staticFile("audio/narration.mp3"),
            },
          };
        }}
      />
    </>
  );
};
