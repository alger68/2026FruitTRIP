import React from "react";
import { Easing, interpolate, random, useCurrentFrame } from "remotion";
import { FruitChar } from "../components/FruitChar";
import { COLORS, FONT, TEXT } from "../theme";

export const ART_W = 860;
export const ART_H = 620;

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// ① 宜蘭中秋：月亮升起、烤肉冒煙、螢火蟲
const MoonArt: React.FC = () => {
  const f = useCurrentFrame();
  const moonY = interpolate(f, [5, 50], [520, 190], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <svg width={ART_W} height={ART_H}>
      <defs>
        <radialGradient id="glow">
          <stop offset="0%" stopColor="#fff4c2" stopOpacity={0.7} />
          <stop offset="100%" stopColor="#fff4c2" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={ART_W} height={ART_H} rx={30} fill="#1b2147" />
      <circle cx={560} cy={moonY} r={230} fill="url(#glow)" />
      <circle cx={560} cy={moonY} r={120} fill="#ffe9a3" />
      <circle cx={520} cy={moonY - 30} r={18} fill="#f3d67e" />
      <circle cx={600} cy={moonY + 30} r={12} fill="#f3d67e" />
      {/* 山 */}
      <path d={`M0 470 L180 330 L340 460 L520 360 L${ART_W} 480 L${ART_W} ${ART_H} L0 ${ART_H} Z`} fill="#4b2a6b" />
      <path d={`M0 520 L260 430 L520 520 L${ART_W} 450 L${ART_W} ${ART_H} L0 ${ART_H} Z`} fill="#2e1a47" />
      {/* 螢火蟲 */}
      {new Array(14).fill(0).map((_, i) => {
        const x = 40 + random(`ff-x-${i}`) * 780 + Math.sin(f / 15 + i) * 14;
        const y = 330 + random(`ff-y-${i}`) * 200 + Math.cos(f / 12 + i) * 10;
        const o = 0.3 + 0.7 * Math.abs(Math.sin(f / 10 + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={5} fill="#d9ff6b" opacity={o} />;
      })}
      {/* 烤肉架 */}
      <g transform="translate(150 470)">
        {new Array(4).fill(0).map((_, i) => {
          const p = ((f + i * 12) % 48) / 48;
          return (
            <circle
              key={i}
              cx={40 + Math.sin(p * 6 + i) * 12}
              cy={-10 - p * 130}
              r={14 + p * 22}
              fill="#ddd"
              opacity={0.55 * (1 - p)}
            />
          );
        })}
        <rect x={-20} y={0} width={120} height={36} rx={10} fill="#333" />
        <rect x={-14} y={6} width={108} height={10} fill="#ff6a2b" />
        <rect x={0} y={36} width={8} height={60} fill="#555" />
        <rect x={72} y={36} width={8} height={60} fill="#555" />
      </g>
    </svg>
  );
};

// ② 香港・澳門：飛機飛過、摩天輪轉動
const TripArt: React.FC = () => {
  const f = useCurrentFrame();
  const planeX = interpolate(f, [0, 110], [-160, ART_W + 60], clamp);
  const planeY = 170 - Math.sin((planeX / ART_W) * Math.PI) * 60;
  const rot = f * 1.2;
  return (
    <svg width={ART_W} height={ART_H}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b6fd8" />
          <stop offset="100%" stopColor="#f59fb5" />
        </linearGradient>
      </defs>
      <rect width={ART_W} height={ART_H} rx={30} fill="url(#sky)" />
      {/* 城市剪影 */}
      {[60, 140, 200, 280, 330, 400].map((x, i) => (
        <rect
          key={i}
          x={x}
          y={300 + (i % 3) * 40}
          width={56}
          height={ART_H}
          fill="#253463"
          opacity={0.85}
        />
      ))}
      {/* 摩天輪 */}
      <g transform={`translate(640 340)`}>
        <line x1={0} y1={0} x2={-70} y2={220} stroke="#fff" strokeWidth={8} />
        <line x1={0} y1={0} x2={70} y2={220} stroke="#fff" strokeWidth={8} />
        <g transform={`rotate(${rot})`}>
          <circle r={150} fill="none" stroke="#fff" strokeWidth={8} />
          {new Array(8).fill(0).map((_, i) => (
            <line
              key={i}
              x1={0}
              y1={0}
              x2={Math.cos((i * Math.PI) / 4) * 150}
              y2={Math.sin((i * Math.PI) / 4) * 150}
              stroke="#fff"
              strokeWidth={4}
            />
          ))}
        </g>
        {new Array(8).fill(0).map((_, i) => {
          const a = ((rot + i * 45) * Math.PI) / 180;
          return (
            <rect
              key={i}
              x={Math.cos(a) * 150 - 16}
              y={Math.sin(a) * 150 - 6}
              width={32}
              height={30}
              rx={8}
              fill={[COLORS.red, COLORS.gold, "#4ea1ff", COLORS.green][i % 4]}
            />
          );
        })}
        <circle r={14} fill={COLORS.gold} />
      </g>
      {/* 海 */}
      <rect x={0} y={540} width={ART_W} height={80} fill="#1f4fa3" />
      <path
        d={`M0 548 ${new Array(18)
          .fill(0)
          .map((_, i) => `Q${i * 50 + 25} ${540 + Math.sin(f / 6 + i) * 6} ${(i + 1) * 50} 548`)
          .join(" ")}`}
        stroke="#9cc6ff"
        strokeWidth={4}
        fill="none"
      />
      {/* 飛機 */}
      <g transform={`translate(${planeX} ${planeY}) rotate(-6)`}>
        <line x1={-260} y1={10} x2={-40} y2={10} stroke="#fff" strokeWidth={4} strokeDasharray="14 12" opacity={0.7} />
        <path d="M-40 0 L80 0 Q110 8 80 18 L-40 18 Z" fill="#fff" />
        <path d="M0 4 L-30 -50 L-5 -50 L40 4 Z" fill="#e0483e" />
        <path d="M0 14 L-30 60 L-5 60 L40 14 Z" fill="#e0483e" />
        <path d="M-40 2 L-60 -30 L-45 -30 L-25 2 Z" fill="#e0483e" />
      </g>
    </svg>
  );
};

// ③ 新家聚會：房子窗戶一格格亮起、火鍋冒煙
const HomeArt: React.FC = () => {
  const f = useCurrentFrame();
  const windows = [
    [330, 300], [450, 300], [330, 400], [450, 400],
  ];
  return (
    <svg width={ART_W} height={ART_H}>
      <rect width={ART_W} height={ART_H} rx={30} fill="#1d1630" />
      {/* 房子 */}
      <path d="M260 230 L430 100 L600 230 Z" fill={COLORS.red} />
      <rect x={290} y={230} width={280} height={250} fill="#f3e3c3" />
      <rect x={520} y={120} width={36} height={70} fill="#8a5a3c" />
      {windows.map(([x, y], i) => {
        const lit = f > 15 + i * 12;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={80}
            height={70}
            rx={8}
            fill={lit ? COLORS.gold : "#3a3550"}
            stroke="#8a5a3c"
            strokeWidth={5}
          />
        );
      })}
      {/* 火鍋 */}
      <g transform="translate(430 555)">
        {new Array(5).fill(0).map((_, i) => {
          const p = ((f + i * 10) % 50) / 50;
          return (
            <path
              key={i}
              d={`M${-80 + i * 40} ${-50 - p * 120} q 14 -24 0 -48 q -14 -24 0 -48`}
              stroke="#fff"
              strokeWidth={8}
              strokeLinecap="round"
              fill="none"
              opacity={0.6 * (1 - p)}
            />
          );
        })}
        <ellipse cx={0} cy={-30} rx={190} ry={36} fill="#c94a2c" />
        <ellipse cx={0} cy={-36} rx={170} ry={24} fill="#f7d9a8" />
        <path d="M-190 -30 Q-170 50 0 50 Q170 50 190 -30 Z" fill="#555" />
        <circle cx={-60} cy={-38} r={14} fill="#f08c8c" />
        <circle cx={40} cy={-36} r={12} fill="#6bbf59" />
        <circle cx={90} cy={-40} r={10} fill="#fff" />
      </g>
    </svg>
  );
};

// ④ 動一下啦：水果開合跳＋進度條跑到 30 分鐘
const MoveArt: React.FC = () => {
  const f = useCurrentFrame();
  const progress = interpolate(f, [10, 100], [0, 30], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const kinds = ["strawberry", "grape", "kiwi"] as const;
  return (
    <svg width={ART_W} height={ART_H}>
      <rect width={ART_W} height={ART_H} rx={30} fill="#13301f" />
      {kinds.map((k, i) => {
        const jump = Math.abs(Math.sin((f + i * 6) / 6)) * 90;
        return (
          <foreignObject key={k} x={120 + i * 230} y={150 - jump} width={200} height={260}>
            <FruitChar kind={k} size={170} hat accessory="headband" blinkOffset={i * 30} />
          </foreignObject>
        );
      })}
      <rect x={80} y={470} width={700} height={50} rx={25} fill="#0b1d12" />
      <rect
        x={80}
        y={470}
        width={(700 * progress) / 30}
        height={50}
        rx={25}
        fill={COLORS.green}
      />
      <text
        x={430}
        y={580}
        textAnchor="middle"
        fill="#fff"
        fontSize={52}
        fontWeight={900}
        fontFamily={FONT}
      >
        {Math.round(progress)} / 30 {TEXT.progress}
      </text>
    </svg>
  );
};

export const RecapArt: React.FC<{ art: "moon" | "trip" | "home" | "move" }> = ({
  art,
}) => {
  switch (art) {
    case "moon":
      return <MoonArt />;
    case "trip":
      return <TripArt />;
    case "home":
      return <HomeArt />;
    case "move":
      return <MoveArt />;
  }
};
