import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { HEIGHT, WIDTH } from "../theme";

type Props = {
  count?: number;
  speed?: number; // 速度倍率
  seed?: string;
  opacity?: number;
};

// 全片飄雪：用 random(seed) 讓每次輸出結果一致
export const Snow: React.FC<Props> = ({
  count = 90,
  speed = 1,
  seed = "snow",
  opacity = 0.9,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={WIDTH} height={HEIGHT}>
        {new Array(count).fill(0).map((_, i) => {
          const r = 2 + random(`${seed}-r-${i}`) * 6;
          const x0 = random(`${seed}-x-${i}`) * WIDTH;
          const y0 = random(`${seed}-y-${i}`) * (HEIGHT + 100);
          const v = (1.2 + random(`${seed}-v-${i}`) * 2.4) * speed * (r / 5);
          const sway = 10 + random(`${seed}-s-${i}`) * 30;
          const phase = random(`${seed}-p-${i}`) * Math.PI * 2;
          const y = ((y0 + frame * v) % (HEIGHT + 100)) - 50;
          const x = x0 + Math.sin(frame / 40 + phase) * sway;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={r}
              fill="#fff"
              opacity={opacity * (0.35 + (r / 8) * 0.65)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
