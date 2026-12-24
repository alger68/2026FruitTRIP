import React from "react";
import { Composition } from "remotion";
import { XmasVideo } from "./XmasVideo";
import { FPS, HEIGHT, TOTAL_FRAMES, WIDTH } from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="XmasVideo"
    component={XmasVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{ music: true }}
  />
);
