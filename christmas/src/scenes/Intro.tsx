import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { PopText } from "../components/PopText";
import { COLORS, SCENES, TEXT } from "../theme";

const Counter: React.FC<{ to: number; start: number }> = ({ to, start }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, start + 30], [0, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return <span style={{ color: COLORS.gold }}>{Math.round(v)}</span>;
};

// 第 1 幕：開場（0–5 秒）
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.intro;
  const exit = interpolate(frame, [duration - 18, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const tagOpacity = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const big: React.CSSProperties = {
    fontSize: 170,
    whiteSpace: "nowrap",
    fontWeight: 900,
    lineHeight: 1.12,
    letterSpacing: 2,
  };
  const [y, gang, merry] = TEXT.introLines;
  const [fam, ppl, yrs] = TEXT.introSub;

  return (
    <AbsoluteFill
      style={{
        padding: "0 90px",
        justifyContent: "center",
        transform: `translateY(${-exit * 500}px)`,
        opacity: 1 - exit,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 90,
          opacity: tagOpacity,
          background: COLORS.gold,
          color: "#111",
          fontSize: 40,
          fontWeight: 900,
          padding: "12px 34px",
          borderRadius: 999,
        }}
      >
        {TEXT.tag}
      </div>
      <PopText delay={10} style={{ ...big, color: COLORS.snow }}>
        {y}
      </PopText>
      <PopText delay={18} style={{ ...big, color: COLORS.red }}>
        {gang}
      </PopText>
      <PopText delay={26} style={{ ...big, color: COLORS.gold }}>
        {merry}
      </PopText>
      <PopText
        delay={60}
        style={{
          marginTop: 60,
          fontSize: 50,
          fontWeight: 500,
          color: COLORS.muted,
          lineHeight: 1.6,
        }}
      >
        <Counter to={5} start={60} /> {fam}・<Counter to={23} start={66} /> {ppl}・
        <Counter to={30} start={72} /> {yrs}
      </PopText>
    </AbsoluteFill>
  );
};
