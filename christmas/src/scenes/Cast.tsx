import React from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FruitChar } from "../components/FruitChar";
import { PopText } from "../components/PopText";
import { COLORS, MEMBERS, SCENES, TEXT, WIDTH } from "../theme";

export const GROUND_Y = 1450;
const SIZE = 150;
const GAP = 170;
const JUMP = 18; // 跳躍格數
export const castDelay = (i: number) => 15 + i * 28;

// 落地壓扁再彈起
export const squash = (s: number) =>
  s >= 0 ? 0.22 * Math.exp(-s / 4) * Math.cos(s * 0.9) : 0;

// 第 2 幕：角色登場（5–13 秒）
export const Cast: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { duration } = SCENES.cast;
  const startX = (WIDTH - (MEMBERS.length - 1) * GAP) / 2;
  const bubbleAt = 185;
  const bubble = spring({ frame: frame - bubbleAt, fps, config: { damping: 11 } });
  const fadeOut = interpolate(frame, [duration - 15, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <PopText
        delay={0}
        style={{
          position: "absolute",
          top: 420,
          width: "100%",
          textAlign: "center",
          fontSize: 110,
          fontWeight: 900,
          color: COLORS.snow,
        }}
      >
        {TEXT.castTitle}
      </PopText>

      {/* 雪地 */}
      <svg
        width={WIDTH}
        height={700}
        style={{ position: "absolute", top: GROUND_Y - 20 }}
      >
        <path
          d={`M0 40 Q${WIDTH / 2} -20 ${WIDTH} 40 L${WIDTH} 700 L0 700 Z`}
          fill="#eef3ff"
        />
        <path
          d={`M0 40 Q${WIDTH / 2} -20 ${WIDTH} 40`}
          stroke="#fff"
          strokeWidth={6}
          fill="none"
        />
      </svg>

      {MEMBERS.map((m, i) => {
        const d = castDelay(i);
        const t = Math.min(1, Math.max(0, (frame - d) / JUMP));
        if (frame < d) return null;
        const y = (1 - t) * 700 - Math.sin(Math.PI * t) * 260;
        const s = frame - d - JUMP;
        const q = squash(s);
        const bob = s > 14 ? Math.sin((frame + i * 9) / 8) * 4 : 0;
        const tag = spring({ frame: s - 2, fps, config: { damping: 12 } });
        const cx = startX + i * GAP;
        return (
          <React.Fragment key={m.family}>
            <Sequence from={d + JUMP} durationInFrames={20} layout="none">
              <Html5Audio src={staticFile("sfx/pop.wav")} volume={0.6} />
            </Sequence>
            <div
              style={{
                position: "absolute",
                left: cx - SIZE / 2,
                top: GROUND_Y - SIZE * 1.2 + y,
                transformOrigin: "50% 100%",
                transform: `scale(${1 + q * 0.8}, ${1 - q}) rotate(${bob}deg)`,
              }}
            >
              <FruitChar
                kind={m.fruit}
                size={SIZE}
                blinkOffset={i * 17}
                accessory={i === 0 && frame >= bubbleAt - 10 ? "mic" : "none"}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: cx - 80,
                width: 160,
                top: GROUND_Y + 30,
                textAlign: "center",
                fontSize: 32,
                fontWeight: 900,
                color: "#1d2340",
                opacity: tag,
                transform: `scale(${tag})`,
              }}
            >
              {m.family}
            </div>
          </React.Fragment>
        );
      })}

      {/* 草莓主持人的對白 */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: GROUND_Y - 380,
          width: 900,
          padding: "30px 40px",
          background: COLORS.snow,
          color: "#1d1d1d",
          borderRadius: 40,
          fontSize: 54,
          fontWeight: 900,
          lineHeight: 1.35,
          whiteSpace: "nowrap",
          transformOrigin: "10% 100%",
          transform: `scale(${bubble})`,
          opacity: bubble,
        }}
      >
        {TEXT.castBubble}
        <div
          style={{
            position: "absolute",
            left: 50,
            bottom: -34,
            width: 0,
            height: 0,
            borderLeft: "24px solid transparent",
            borderRight: "24px solid transparent",
            borderTop: `40px solid ${COLORS.snow}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
