import React from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  interpolate,
  staticFile,
} from "remotion";
import { useFonts } from "./components/FontLoader";
import { Snow } from "./components/Snow";
import { Cast } from "./scenes/Cast";
import { Intro } from "./scenes/Intro";
import { Outro } from "./scenes/Outro";
import { Recap } from "./scenes/Recap";
import { Tree } from "./scenes/Tree";
import { COLORS, FONT, SCENES, TOTAL_FRAMES } from "./theme";

export type XmasProps = {
  music: boolean;
};

export const XmasVideo: React.FC<XmasProps> = ({ music }) => {
  useFonts();
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${COLORS.nightTop} 0%, ${COLORS.night} 60%)`,
        fontFamily: FONT,
      }}
    >
      <Snow />
      <Sequence from={SCENES.intro.from} durationInFrames={SCENES.intro.duration} name="1 開場">
        <Intro />
      </Sequence>
      <Sequence from={SCENES.cast.from} durationInFrames={SCENES.cast.duration} name="2 角色登場">
        <Cast />
      </Sequence>
      <Sequence from={SCENES.recap.from} durationInFrames={SCENES.recap.duration} name="3 2026 回顧">
        <Recap />
      </Sequence>
      <Sequence from={SCENES.tree.from} durationInFrames={SCENES.tree.duration} name="4 聖誕樹">
        <Tree />
      </Sequence>
      <Sequence from={SCENES.outro.from} durationInFrames={SCENES.outro.duration} name="5 祝福結尾">
        <Outro />
      </Sequence>
      {music && (
        <Html5Audio
          src={staticFile("jingle.wav")}
          volume={(f) =>
            interpolate(f, [0, 20, TOTAL_FRAMES - 45, TOTAL_FRAMES], [0, 0.45, 0.45, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      )}
    </AbsoluteFill>
  );
};
