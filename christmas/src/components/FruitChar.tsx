import React from "react";
import { useCurrentFrame } from "remotion";
import { FruitKind } from "../theme";

export type Accessory = "none" | "mic" | "sunglasses" | "headband";

type Props = {
  kind: FruitKind;
  size?: number; // 寬度 px
  hat?: boolean;
  accessory?: Accessory;
  blinkOffset?: number; // 讓每個角色眨眼時間錯開
  style?: React.CSSProperties;
};

// 每種水果的臉部中心位置（viewBox 200x240）
const FACE: Record<FruitKind, { x: number; y: number; hatY: number }> = {
  strawberry: { x: 100, y: 140, hatY: 78 },
  orange: { x: 100, y: 145, hatY: 72 },
  grape: { x: 100, y: 120, hatY: 62 },
  pineapple: { x: 100, y: 160, hatY: 82 },
  lemon: { x: 100, y: 150, hatY: 92 },
  kiwi: { x: 100, y: 150, hatY: 72 },
};

const Body: React.FC<{ kind: FruitKind }> = ({ kind }) => {
  switch (kind) {
    case "strawberry":
      return (
        <g>
          <path
            d="M100 225 C40 190 22 120 45 92 C65 70 135 70 155 92 C178 120 160 190 100 225 Z"
            fill="#e8344a"
          />
          {[
            [70, 115], [100, 108], [130, 115], [60, 150], [140, 150],
            [80, 185], [120, 185], [100, 205], [85, 140], [118, 140],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={3} ry={5} fill="#ffd966" />
          ))}
          <path
            d="M60 88 L80 70 L92 84 L100 64 L108 84 L120 70 L140 88 Q100 100 60 88 Z"
            fill="#2f9e5b"
          />
        </g>
      );
    case "orange":
      return (
        <g>
          <circle cx={100} cy={145} r={78} fill="#ff9a1f" />
          <circle cx={70} cy={115} r={18} fill="#ffc06b" opacity={0.6} />
          <path d="M100 68 Q120 48 140 58 Q122 74 100 68 Z" fill="#2f9e5b" />
        </g>
      );
    case "grape":
      return (
        <g>
          {[
            [70, 115], [130, 115], [100, 100], [55, 155], [100, 150],
            [145, 155], [78, 192], [122, 192], [100, 225],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={30} fill={i % 2 ? "#8e44ad" : "#9b59c4"} />
          ))}
          <path d="M100 72 L100 52" stroke="#6b4423" strokeWidth={6} strokeLinecap="round" />
          <path d="M100 60 Q125 40 145 55 Q122 70 100 60 Z" fill="#2f9e5b" />
        </g>
      );
    case "pineapple":
      return (
        <g>
          {[-36, -18, 0, 18, 36].map((a, i) => (
            <path
              key={i}
              d="M100 95 Q92 60 100 25 Q108 60 100 95 Z"
              fill={i % 2 ? "#3fae6a" : "#2f9e5b"}
              transform={`rotate(${a} 100 95)`}
            />
          ))}
          <ellipse cx={100} cy={160} rx={66} ry={74} fill="#f5c542" />
          <clipPath id="pineClip">
            <ellipse cx={100} cy={160} rx={66} ry={74} />
          </clipPath>
          <g stroke="#d99a1c" strokeWidth={3} opacity={0.7} clipPath="url(#pineClip)">
            {[-60, -30, 0, 30, 60].map((d, i) => (
              <line key={`a${i}`} x1={40 + d} y1={95} x2={160 + d} y2={225} />
            ))}
            {[-60, -30, 0, 30, 60].map((d, i) => (
              <line key={`b${i}`} x1={160 + d} y1={95} x2={40 + d} y2={225} />
            ))}
          </g>
          <ellipse
            cx={100}
            cy={160}
            rx={66}
            ry={74}
            fill="none"
            stroke="#f5c542"
            strokeWidth={8}
          />
        </g>
      );
    case "lemon":
      return (
        <g>
          <path
            d="M18 150 Q30 82 100 80 Q170 82 182 150 Q170 218 100 220 Q30 218 18 150 Z"
            fill="#ffe14d"
          />
          <ellipse cx={70} cy={120} rx={20} ry={10} fill="#fff3a6" opacity={0.7} />
        </g>
      );
    case "kiwi":
      return (
        <g>
          <circle cx={100} cy={150} r={80} fill="#8a6239" />
          <circle cx={100} cy={150} r={70} fill="#7cc242" />
          <circle cx={100} cy={150} r={26} fill="#f4f7d9" />
          {new Array(14).fill(0).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <ellipse
                key={i}
                cx={100 + Math.cos(a) * 40}
                cy={150 + Math.sin(a) * 40}
                rx={3}
                ry={5}
                fill="#1d1d1d"
                transform={`rotate(${(a * 180) / Math.PI + 90} ${100 + Math.cos(a) * 40} ${150 + Math.sin(a) * 40})`}
              />
            );
          })}
        </g>
      );
  }
};

const SantaHat: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-12)`}>
    <path d="M-48 0 Q-20 -80 40 -70 Q30 -40 48 0 Z" fill="#e0483e" />
    <rect x={-56} y={-10} width={112} height={22} rx={11} fill="#fff" />
    <circle cx={42} cy={-70} r={13} fill="#fff" />
  </g>
);

export const FruitChar: React.FC<Props> = ({
  kind,
  size = 160,
  hat = true,
  accessory = "none",
  blinkOffset = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const f = FACE[kind];
  // 每 90 格眨一次眼，持續 4 格
  const blinking = (frame + blinkOffset) % 90 < 4;
  const eyeRy = blinking ? 1.5 : 9;
  // 葡萄的臉在上方那顆、奇異果臉在果肉上
  const eyeColor = "#1d1d1d";

  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      style={{ overflow: "visible", ...style }}
    >
      <Body kind={kind} />
      {/* 臉 */}
      <g>
        <ellipse cx={f.x - 22} cy={f.y} rx={7} ry={eyeRy} fill={eyeColor} />
        <ellipse cx={f.x + 22} cy={f.y} rx={7} ry={eyeRy} fill={eyeColor} />
        {!blinking && (
          <>
            <circle cx={f.x - 20} cy={f.y - 4} r={2.5} fill="#fff" />
            <circle cx={f.x + 24} cy={f.y - 4} r={2.5} fill="#fff" />
          </>
        )}
        <ellipse cx={f.x - 38} cy={f.y + 18} rx={10} ry={6} fill="#ff6b8a" opacity={0.55} />
        <ellipse cx={f.x + 38} cy={f.y + 18} rx={10} ry={6} fill="#ff6b8a" opacity={0.55} />
        <path
          d={`M${f.x - 12} ${f.y + 16} Q${f.x} ${f.y + 30} ${f.x + 12} ${f.y + 16}`}
          stroke={eyeColor}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
        />
      </g>
      {accessory === "sunglasses" && (
        <g>
          <rect x={f.x - 40} y={f.y - 12} width={34} height={22} rx={8} fill="#111" />
          <rect x={f.x + 6} y={f.y - 12} width={34} height={22} rx={8} fill="#111" />
          <rect x={f.x - 8} y={f.y - 5} width={16} height={4} fill="#111" />
        </g>
      )}
      {accessory === "headband" && (
        <rect
          x={f.x - 62}
          y={f.y - 36}
          width={124}
          height={16}
          rx={8}
          fill="#4ea1ff"
          stroke="#fff"
          strokeWidth={3}
        />
      )}
      {hat && <SantaHat x={f.x} y={f.hatY} />}
      {accessory === "mic" && (
        <g transform={`translate(${f.x + 70} ${f.y + 20}) rotate(-25)`}>
          <rect x={-6} y={0} width={12} height={46} rx={5} fill="#333" />
          <circle cx={0} cy={-6} r={14} fill="#999" stroke="#555" strokeWidth={3} />
        </g>
      )}
    </svg>
  );
};
