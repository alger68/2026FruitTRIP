import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

type Props = {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
  from?: number; // 起始位移（px，往下）
};

// 由下往上彈入的文字
export const PopText: React.FC<Props> = ({
  children,
  delay = 0,
  style,
  from = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 120 },
  });
  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * from}px) scale(${0.8 + 0.2 * p})`,
        opacity: Math.min(1, p * 1.5),
        ...style,
      }}
    >
      {children}
    </div>
  );
};
