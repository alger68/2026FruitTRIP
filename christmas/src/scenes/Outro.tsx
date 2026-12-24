import React from "react";
import {
  AbsoluteFill,
  Easing,
  Html5Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FruitChar } from "../components/FruitChar";
import { PopText } from "../components/PopText";
import { Snow } from "../components/Snow";
import { COLORS, MEMBERS, SCENES, TEXT, WIDTH } from "../theme";
import { squash } from "./Cast";
import { ORNAMENTS, STAR_Y, TreeArt } from "./Tree";

const ZOOM_TO = 0.5;
const SHIFT_Y = -230;
const JUMP_AT = 140; // 水果從樹上跳下來
const JUMP = 22;
const ROW_Y = 1700;
const SIZE = 140;

// 第 5 幕：祝福結尾（43–50 秒）
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { duration } = SCENES.outro;
  const zoom = interpolate(frame, [0, 40], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const s = 1 + (ZOOM_TO - 1) * zoom;
  const dy = SHIFT_Y * zoom;
  const treeFrame = SCENES.tree.duration + frame;
  const jumped = frame >= JUMP_AT;
  const blackout = interpolate(frame, [duration - 20, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const big: React.CSSProperties = {
    width: "100%",
    textAlign: "center",
    fontWeight: 900,
    lineHeight: 1.2,
  };

  return (
    <AbsoluteFill>
      <Snow count={70} speed={1.8} seed="outro" />
      <AbsoluteFill
        style={{
          transformOrigin: `${WIDTH / 2}px ${STAR_Y}px`,
          transform: `translateY(${dy}px) scale(${s})`,
        }}
      >
        <TreeArt frame={treeFrame} fps={fps} showOrnaments={!jumped} />
      </AbsoluteFill>

      <div style={{ position: "absolute", top: 930, width: "100%" }}>
        <PopText delay={35} style={{ ...big, fontSize: 108, color: COLORS.red }}>
          {TEXT.outro[0]}
        </PopText>
        <PopText delay={50} style={{ ...big, fontSize: 96, color: COLORS.gold, marginTop: 20 }}>
          {TEXT.outro[1]}
        </PopText>
        <PopText delay={70} style={{ ...big, fontSize: 64, color: COLORS.snow, marginTop: 40 }}>
          {TEXT.outro[2]}
        </PopText>
      </div>

      {/* 水果從樹上跳下來排成一排揮手 */}
      {jumped &&
        MEMBERS.map((m, i) => {
          const [ox, oy] = ORNAMENTS[i];
          const sx = WIDTH / 2 + (ox - WIDTH / 2) * ZOOM_TO;
          const sy = STAR_Y + (oy - STAR_Y) * ZOOM_TO + SHIFT_Y;
          const tx = 115 + i * 170;
          const t = Math.min(1, (frame - JUMP_AT - i * 3) / JUMP);
          if (t < 0) return null;
          const x = sx + (tx - sx) * t;
          const y = sy + (ROW_Y - sy) * t - Math.sin(Math.PI * t) * 80;
          const size = 60 + (SIZE - 60) * t;
          const q = squash(frame - JUMP_AT - i * 3 - JUMP);
          const wave = t >= 1 ? Math.sin((frame + i * 5) / 4) * 10 : 0;
          return (
            <div
              key={m.family}
              style={{
                position: "absolute",
                left: x - size / 2,
                top: y - size * 0.6,
                transformOrigin: "50% 100%",
                transform: `scale(${1 + q * 0.8}, ${1 - q}) rotate(${wave}deg)`,
              }}
            >
              <FruitChar kind={m.fruit} size={size} blinkOffset={i * 11} />
            </div>
          );
        })}

      <Sequence from={JUMP_AT + JUMP + 10} layout="none">
        <Html5Audio src={staticFile("sfx/ding.wav")} volume={0.8} />
      </Sequence>

      <AbsoluteFill style={{ background: "#000", opacity: blackout }} />
      <div
        style={{
          position: "absolute",
          right: 60,
          bottom: 60,
          fontSize: 36,
          fontWeight: 900,
          color: COLORS.muted,
          opacity: interpolate(frame, [80, 100], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {TEXT.signature}
      </div>
    </AbsoluteFill>
  );
};
