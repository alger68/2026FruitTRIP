export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const COLORS = {
  night: "#0d0d12",
  nightTop: "#141a2e",
  red: "#e0483e",
  green: "#2f9e5b",
  gold: "#f5c542",
  snow: "#ffffff",
  muted: "#a3a3b5",
  card: "#17171f",
};

export const FONT = '"Noto Sans TC", "Noto Color Emoji", sans-serif';

// 各幕起點與長度（格數，30fps）
export const SCENES = {
  intro: { from: 0, duration: 150 },
  cast: { from: 150, duration: 240 },
  recap: { from: 390, duration: 600 },
  tree: { from: 990, duration: 300 },
  outro: { from: 1290, duration: 210 },
};

export const TOTAL_FRAMES = 1500;

export type FruitKind =
  | "strawberry"
  | "orange"
  | "grape"
  | "pineapple"
  | "lemon"
  | "kiwi";

// 水果幫成員：要換水果或名字改這裡就好
export const MEMBERS: { family: string; fruit: FruitKind }[] = [
  { family: "水果家", fruit: "strawberry" },
  { family: "阿伯家", fruit: "orange" },
  { family: "阿冠家", fruit: "grape" },
  { family: "余老闆家", fruit: "pineapple" },
  { family: "呂老闆家", fruit: "lemon" },
  { family: "老戰友", fruit: "kiwi" },
];

export const RECAP_CARDS = [
  {
    date: "9/25–9/26",
    title: "宜蘭紫森林・中秋",
    note: "月圓 BBQ、博餅、夜探樹蛙",
    accent: "#f5c542",
    art: "moon" as const,
    fruit: "orange" as FruitKind,
  },
  {
    date: "10/9–10/12",
    title: "香港・澳門",
    note: "水舞間、葡國菜、和威哥會合",
    accent: "#4ea1ff",
    art: "trip" as const,
    fruit: "lemon" as FruitKind,
  },
  {
    date: "10/31",
    title: "水果家新家聚會",
    note: "日式清湯火鍋＋壽星環節",
    accent: "#e0483e",
    art: "home" as const,
    fruit: "strawberry" as FruitKind,
  },
  {
    date: "全年",
    title: "動一下啦！",
    note: "30 分鐘運動冒險島，大家一起動",
    accent: "#2f9e5b",
    art: "move" as const,
    fruit: "pineapple" as FruitKind,
  },
];

export const TEXT = {
  tag: "水果幫・聖誕特輯",
  introLines: ["2026", "水果幫", "聖誕快樂！"],
  introSub: ["個家庭", "個人", "年的交情"],
  castTitle: "水果幫 出場！",
  castBubble: "各位～今年我們玩得超開心！",
  recapHeader: "2026 回顧",
  treeLine: "三十年，一起閃閃發亮",
  outro: ["Merry Christmas", "聖誕快樂・新年快樂", "2027，水果幫繼續出發！"],
  signature: "水果幫 2026",
  progress: "分鐘",
};

// 給字型預先載入用：把所有會出現的字串串起來
export const ALL_TEXT = [
  TEXT.tag,
  ...TEXT.introLines,
  ...TEXT.introSub,
  TEXT.castTitle,
  TEXT.castBubble,
  TEXT.recapHeader,
  TEXT.treeLine,
  ...TEXT.outro,
  TEXT.signature,
  TEXT.progress,
  ...MEMBERS.map((m) => m.family),
  ...RECAP_CARDS.flatMap((c) => [c.date, c.title, c.note]),
  "0123456789/–・，、！～＋ ",
].join("");
