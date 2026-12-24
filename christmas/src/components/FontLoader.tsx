import "@fontsource/noto-sans-tc/500.css";
import "@fontsource/noto-sans-tc/900.css";
import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { ALL_TEXT } from "../theme";

// 等中文字型載完再開始截圖，避免出現方框或預設字型
export const useFonts = () => {
  const [handle] = useState(() => delayRender("Loading Noto Sans TC"));
  useEffect(() => {
    Promise.all([
      document.fonts.load('900 100px "Noto Sans TC"', ALL_TEXT),
      document.fonts.load('500 100px "Noto Sans TC"', ALL_TEXT),
    ])
      .then(() => continueRender(handle))
      .catch((err) => {
        console.error(err);
        continueRender(handle);
      });
  }, [handle]);
};
