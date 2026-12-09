import React from "react";
import { Composition } from "remotion";
import { B6StoryVideo } from "./B6StoryVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={B6StoryVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
