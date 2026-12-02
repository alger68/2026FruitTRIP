import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Accessory, FruitChar } from "../components/FruitChar";
import { COLORS, RECAP_CARDS, TEXT } from "../theme";
import { ART_H, ART_W, RecapArt } from "./RecapArt";

export const CARD_LEN = 150;

const ACCESSORY: Record<string, Accessory> = {
  moon: "none",
  trip: "sunglasses",
  home: "mic",
  move: "headband",
};

const Card: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const c = RECAP_CARDS[index];
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 90 } });
  const leave = interpolate(frame, [CARD_LEN - 14, CARD_LEN], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });
  const x = (1 - enter) * width - leave * width;
  const titleChars = Array.from(c.title);
  const fruitPop = spring({ frame: frame - 25, fps, config: { damping: 9 } });

  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) rotate(${(1 - enter) * 6}deg)` }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          top: 360,
          width: 940,
          height: 1260,
          background: COLORS.card,
          border: `5px solid ${c.accent}`,
          borderRadius: 48,
          padding: "50px 40px",
          boxSizing: "border-box",
          boxShadow: `0 0 80px ${c.accent}44`,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: c.accent,
            color: "#111",
            fontSize: 42,
            fontWeight: 900,
            padding: "8px 30px",
            borderRadius: 999,
          }}
        >
          {c.date}
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 96,
            fontWeight: 900,
            color: COLORS.snow,
            whiteSpace: "nowrap",
          }}
        >
          {titleChars.map((ch, i) => {
            const o = interpolate(frame, [8 + i * 3, 14 + i * 3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <span
                key={i}
                style={{
                  opacity: o,
                  display: "inline-block",
                  transform: `translateY(${(1 - o) * 30}px)`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{ marginTop: 30, width: ART_W, height: ART_H }}>
          <RecapArt art={c.art} />
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 46,
            fontWeight: 500,
            color: COLORS.muted,
            opacity: interpolate(frame, [30, 45], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {c.note}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 40,
          top: 1440,
          transform: `scale(${fruitPop}) rotate(${Math.sin(frame / 7) * 6}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        <FruitChar
          kind={c.fruit}
          size={190}
          accessory={ACCESSORY[c.art]}
          blinkOffset={index * 20}
        />
      </div>
    </AbsoluteFill>
  );
};

// 第 3 幕：2026 回顧（13–33 秒），4 張卡片輪播
export const Recap: React.FC = () => {
  const frame = useCurrentFrame();
  const page = Math.min(RECAP_CARDS.length - 1, Math.floor(frame / CARD_LEN));
  const headerIn = interpolate(frame, [0, 15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const headerOut = interpolate(
    frame,
    [RECAP_CARDS.length * CARD_LEN - 15, RECAP_CARDS.length * CARD_LEN],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 90,
          right: 90,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: headerIn * headerOut,
        }}
      >
        <div style={{ fontSize: 84, fontWeight: 900, color: COLORS.gold }}>
          {TEXT.recapHeader}
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {RECAP_CARDS.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === page ? 50 : 20,
                height: 20,
                borderRadius: 10,
                background: i === page ? COLORS.gold : "#444",
              }}
            />
          ))}
        </div>
      </div>
      {RECAP_CARDS.map((_, i) => (
        <Sequence key={i} from={i * CARD_LEN} durationInFrames={CARD_LEN}>
          <Card index={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
