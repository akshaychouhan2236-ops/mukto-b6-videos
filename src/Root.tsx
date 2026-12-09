import React from "react";
import { Composition, staticFile } from "remotion";
import { B6StoryVideo, StoryData } from "./B6StoryVideo";
import { RobotStory } from "./compositions/RobotStory";
import robotTimeline from "./compositions/RobotStory/timeline.json";

export const DEFAULT_STORY: StoryData = {
  title: "মুক্তোর চশমা রহস্য আর ছোট্ট মেয়ের কাণ্ড",
  style: "B1_minimal_line_art",
  fps: 30,
  total_frames: 1080,
  scenes: [
    {
      id: 1,
      acting_beat: "search_glasses",
      prop: "glasses_on_head",
      emotion: "dramatic",
      narration_bn: "সকালবেলা ঘুম থেকে উঠেই মুক্তো হন্যে হয়ে সারা ঘরে নিজের চশমা খুঁজতে লাগল, অথচ চশমাটা তার কপালেই ছিল!",
      subtitle_bn: "কপালে চশমা রেখেই মুক্তোর চশমা খোঁজা!",
      duration_sec: 6,
      duration_frames: 180,
    },
    {
      id: 2,
      acting_beat: "toy_steal",
      prop: "toy_ball",
      emotion: "mischievous",
      narration_bn: "এই সুযোগে ছোট্ট মেয়েটি চুপিচুপি এসে বাবার চায়ের কাপের পাশ থেকে রঙিন বলটা নিয়ে খিলখিল করে পালিয়ে গেল।",
      subtitle_bn: "ছোট্ট মেয়ের দুষ্টুমি আর বল নিয়ে দৌড়!",
      duration_sec: 6,
      duration_frames: 180,
    },
    {
      id: 3,
      acting_beat: "dramatic_shock",
      prop: "coffee_mug",
      emotion: "surprised",
      narration_bn: "হঠাৎ পায়ের কাছে খেলনা দেখে মুক্তো এমন নাটকীয়ভাবে চমকে উঠল, যেন ঘরের ভেতর বাঘ ঢুকে পড়েছে!",
      subtitle_bn: "খেলনা দেখে মুক্তোর নাটকীয় চিৎকার!",
      duration_sec: 6,
      duration_frames: 180,
    },
    {
      id: 4,
      acting_beat: "rumky_points",
      prop: "tea_cup",
      emotion: "warm",
      narration_bn: "রুমকি শান্তভাবে হাসতে হাসতে আঙুল তুলে দেখিয়ে দিল, ওগো তোমার চশমা তো তোমার কপালের ওপরেই বসে আছে!",
      subtitle_bn: "রুমকির মিষ্টি হাসি: চশমা তো কপালেই!",
      duration_sec: 6,
      duration_frames: 180,
    },
    {
      id: 5,
      acting_beat: "peekaboo_play",
      prop: "couch_peek",
      emotion: "playful",
      narration_bn: "ততক্ষণে ছোট্ট মেয়েটি সোফার আড়াল থেকে উঁকি দিয়ে বাবার দিকে তাকিয়ে মিষ্টি করে হাততালি দিতে লাগল।",
      subtitle_bn: "সোফার আড়াল থেকে ছোট্ট মেয়ের উঁকি!",
      duration_sec: 6,
      duration_frames: 180,
    },
    {
      id: 6,
      acting_beat: "family_hug",
      prop: "hearts",
      emotion: "loving",
      narration_bn: "সব নাটক ভুলে মুক্তো হেসে ফেলল, আর রুমকি ও ছোট্ট মেয়েকে জড়িয়ে ধরে শুরু হলো তাদের সুন্দর সকাল।",
      subtitle_bn: "হাসি আর ভালোবাসায় ভরা মিষ্টি সকাল।",
      duration_sec: 6,
      duration_frames: 180,
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="B6StoryVideo"
        component={B6StoryVideo}
        durationInFrames={1080}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          story: DEFAULT_STORY,
        }}
        calculateMetadata={async ({ props }) => {
          try {
            const res = await fetch(staticFile("story.json"));
            if (res.ok) {
              const loaded = (await res.json()) as StoryData;
              if (loaded?.scenes?.length) {
                const total =
                  loaded.total_frames ||
                  loaded.scenes.reduce((acc, s) => acc + (s.duration_frames || 180), 0);
                return {
                  durationInFrames: total,
                  fps: loaded.fps || 30,
                  props: {
                    ...props,
                    story: loaded,
                  },
                };
              }
            }
          } catch {
            // Fallback to default story
          }
          return {
            durationInFrames: 1080,
            fps: 30,
            props,
          };
        }}
      />
      <Composition
        id="RobotStory"
        component={RobotStory}
        durationInFrames={(robotTimeline as { totalFrames: number }).totalFrames}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
