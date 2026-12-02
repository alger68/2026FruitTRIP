# 🎄 水果幫 2026 聖誕動畫（Remotion）

分鏡腳本見 [SCRIPT.md](SCRIPT.md)。直式 1080×1920、30fps、45 秒。

## 使用方式

```bash
cd christmas
npm install
npm run studio   # 在瀏覽器即時預覽、拖時間軸
npm run render   # 輸出 out/xmas.mp4
```

## 想改內容？

| 要改什麼 | 檔案 |
|---|---|
| 家庭名稱、對應水果 | `src/theme.ts` 的 `MEMBERS` |
| 回顧卡片（日期、標題、說明） | `src/theme.ts` 的 `RECAP_CARDS` |
| 所有字幕、祝福語 | `src/theme.ts` 的 `TEXT` |
| 各幕長度 | `src/theme.ts` 的 `SCENES` |
| 水果角色外型 | `src/components/FruitChar.tsx` |
| 音樂、音效 | `python3 scripts/make_audio.py` 重新產生，或直接換掉 `public/jingle.wav` |

關掉背景音樂：在 Studio 右側把 `music` 設成 `false`，或
`npx remotion render XmasVideo out/xmas.mp4 --props='{"music":false}'`。

## 音樂

背景音樂是程式合成的鈴鐺版〈Jingle Bells〉（1857 年作品，已屬公有領域），音效也是合成的，可放心分享。
