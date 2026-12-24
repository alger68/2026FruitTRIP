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
import { COLORS, FONT, HEIGHT, MEMBERS, TEXT, WIDTH } from "../theme";
import { squash } from "./Cast";

const CX = WIDTH / 2;
export const STAR_Y = 560;
const ORN_SIZE = 120;
const JUMP = 20;

// 三層樹：底邊 y、寬度、頂點 y
const TIERS = [
  { base: 1360, w: 780, apex: 1000 },
  { base: 1120, w: 620, apex: 780 },
  { base: 900, w: 460, apex: 560 },
];

// 水果掛飾位置（中心點）
export const ORNAMENTS: [number, number][] = [
  [320, 1290],
  [760, 1290],
  [540, 1200],
  [420, 1040],
  [660, 1040],
  [540, 840],
];

export const ornamentDelay = (i: number) => 60 + i * 22;
export const STAR_AT = 205;

// 燈泡：沿著每層畫一條弧線
const BULBS = TIERS.flatMap((t, ti) =>
  new Array(9).fill(0).map((_, k) => {
    const u = k / 8;
    const y0 = t.base - 70 - ti * 4;
    const half = (t.w / 2) * ((y0 - t.apex) / (t.base - t.apex)) * 0.95;
    const x = CX - half + u * half * 2;
    const y = y0 - 30 + Math.sin(u * Math.PI) * 50;
    return { x, y };
  }),
);

type ArtProps = {
  frame: number;
  fps: number;
  showOrnaments?: boolean;
};

// 聖誕樹本體（第 4、5 幕共用）
export const TreeArt: React.FC<ArtProps> = ({
  frame,
  fps,
  showOrnaments = true,
}) => {
  const landed = ORNAMENTS.filter(
    (_, i) => frame >= ornamentDelay(i) + JUMP,
  ).length;
  const star = spring({
    frame: frame - STAR_AT,
    fps,
    config: { damping: 10, stiffness: 80 },
  });
  const starY = interpolate(star, [0, 1], [-200, STAR_Y]);
  const starOn = frame >= STAR_AT + 12;
  const glow = starOn
    ? interpolate(frame, [STAR_AT + 12, STAR_AT + 40], [0, 1], {
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill>
      <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="starGlow">
            <stop offset="0%" stopColor="#fff1a8" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#fff1a8" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* 光芒 */}
        {glow > 0 && (
          <g opacity={glow}>
            <circle cx={CX} cy={STAR_Y} r={260 * glow} fill="url(#starGlow)" />
            <g transform={`translate(${CX} ${STAR_Y}) rotate(${frame * 0.6})`}>
              {new Array(12).fill(0).map((_, i) => (
                <rect
                  key={i}
                  x={-4}
                  y={90}
                  width={8}
                  height={120 * glow}
                  rx={4}
                  fill="#ffe680"
                  opacity={0.6}
                  transform={`rotate(${i * 30})`}
                />
              ))}
            </g>
          </g>
        )}
        {/* 樹幹 */}
        <rect
          x={CX - 45}
          y={1350}
          width={90}
          height={110}
          fill="#7a4b2a"
          opacity={interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" })}
        />
        {/* 三層樹（由下往上長出） */}
        {TIERS.map((t, i) => {
          const g = spring({
            frame: frame - 5 - i * 14,
            fps,
            config: { damping: 13 },
          });
          return (
            <g
              key={i}
              transform={`translate(${CX} ${t.base}) scale(${g}) translate(${-CX} ${-t.base})`}
            >
              <path
                d={`M${CX} ${t.apex} L${CX + t.w / 2} ${t.base} Q${CX} ${t.base + 30} ${CX - t.w / 2} ${t.base} Z`}
                fill={i % 2 ? "#2a8a50" : COLORS.green}
              />
              <path
                d={`M${CX - t.w / 2} ${t.base} Q${CX} ${t.base + 30} ${CX + t.w / 2} ${t.base}`}
                stroke="#fff"
                strokeWidth={10}
                fill="none"
                strokeLinecap="round"
              />
            </g>
          );
        })}
        {/* 燈泡：每掛上一個水果，就多亮一段 */}
        {BULBS.map((b, i) => {
          const lit = i < (landed / ORNAMENTS.length) * BULBS.length;
          const colors = [COLORS.gold, COLORS.red, "#4ea1ff", "#ff8fd1"];
          const tw = 0.6 + 0.4 * Math.abs(Math.sin(frame / 6 + i));
          return (
            <circle
              key={i}
              cx={b.x}
              cy={b.y}
              r={11}
              fill={lit ? colors[i % 4] : "#1d3b29"}
              opacity={lit ? tw : 0.8}
            />
          );
        })}
        {/* 星星 */}
        {frame >= STAR_AT && (
          <g transform={`translate(${CX} ${starY})`}>
            <path
              d={new Array(10)
                .fill(0)
                .map((_, i) => {
                  const r = i % 2 ? 50 : 115;
                  const a = (i * Math.PI) / 5 - Math.PI / 2;
                  return `${i ? "L" : "M"}${Math.cos(a) * r} ${Math.sin(a) * r}`;
                })
                .join(" ") + " Z"}
              fill={starOn ? COLORS.gold : "#b8932c"}
              stroke="#fff6c8"
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <text
              y={22}
              textAnchor="middle"
              fontSize={64}
              fontWeight={900}
              fontFamily={FONT}
              fill="#7a2a00"
              opacity={glow}
            >
              30
            </text>
          </g>
        )}
      </svg>

      {/* 水果掛飾 */}
      {showOrnaments &&
        MEMBERS.map((m, i) => {
          const d = ornamentDelay(i);
          if (frame < d) return null;
          const t = Math.min(1, (frame - d) / JUMP);
          const [tx, ty] = ORNAMENTS[i];
          const sx = CX + (i - 2.5) * 160;
          const sy = HEIGHT + 150;
          const x = sx + (tx - sx) * t;
          const y = sy + (ty - sy) * t - Math.sin(Math.PI * t) * 300;
          const q = squash(frame - d - JUMP);
          return (
            <div
              key={m.family}
              style={{
                position: "absolute",
                left: x - ORN_SIZE / 2,
                top: y - ORN_SIZE * 0.6,
                transform: `scale(${1 + q * 0.8}, ${1 - q})`,
              }}
            >
              <FruitChar kind={m.fruit} size={ORN_SIZE} blinkOffset={i * 13} />
            </div>
          );
        })}
    </AbsoluteFill>
  );
};

// 第 4 幕：一起裝飾聖誕樹（33–43 秒）
export const Tree: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <TreeArt frame={frame} fps={fps} />
      {MEMBERS.map((_, i) => (
        <Sequence key={i} from={ornamentDelay(i) + JUMP} durationInFrames={20} layout="none">
          <Html5Audio src={staticFile("sfx/pop.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={STAR_AT + 12} durationInFrames={60} layout="none">
        <Html5Audio src={staticFile("sfx/ding.wav")} volume={0.5} />
      </Sequence>
      <PopText
        delay={STAR_AT + 30}
        style={{
          position: "absolute",
          top: 1530,
          width: "100%",
          textAlign: "center",
          fontSize: 80,
          fontWeight: 900,
          color: COLORS.gold,
        }}
      >
        {TEXT.treeLine}
      </PopText>
    </AbsoluteFill>
  );
};
