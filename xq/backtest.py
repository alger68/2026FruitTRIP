"""
大哥小弟策略回測（與 01/02 兩支 XS 腳本相同邏輯）

用法：
  python3 backtest.py 資料.csv            # 用 XQ 匯出的 1 分 K 回測
  python3 backtest.py --demo              # 用模擬行情測試程式邏輯
  python3 backtest.py --selftest          # 用講義第 61 頁的情境做單元測試

CSV 欄位（中英文皆可）：日期,時間,開盤價,最高價,最低價,收盤價,成交量
  時間可為 HHMMSS、HH:MM:SS 或 HH:MM。

成交假設：訊號出現在 K 棒收盤，下一根 K 棒開盤成交（同 XQ 回測預設）。
"""
import sys
import random
import math
from dataclasses import dataclass, field

import pandas as pd
import numpy as np


# ---------- 參數（對應 XS input） ----------
@dataclass
class Params:
    bb_len: int = 20
    bb_dev: float = 2.0
    lookback: int = 30
    vol_mul: float = 2.0
    start_t: int = 90000
    end_t: int = 132000
    flat_t: int = 134000
    # 小弟
    stop_pts: float = 17
    min_room: float = 10  # 距中軌最少點數
    max_bars_small: int = 10
    # 大哥
    buffer: float = 5
    wait_bars: int = 5
    big_stop: float = 20
    big_target: float = 40
    max_bars_big: int = 15


@dataclass
class Contract:
    name: str
    point_value: float   # 每點價值
    fee: float           # 單邊手續費（元）
    tax_rate: float = 0.00002  # 期交稅 十萬分之二（單邊，按契約價值）
    slip_pts: float = 1  # 單邊滑價點數


TMF = Contract("微台 TMF（小弟）", 10, fee=15)
MTX = Contract("小台 MTX（大哥）", 50, fee=25)


# ---------- 讀檔 ----------
COLS = {
    "日期": "date", "date": "date", "Date": "date",
    "時間": "time", "time": "time", "Time": "time",
    "開盤價": "open", "開盤": "open", "open": "open", "Open": "open",
    "最高價": "high", "最高": "high", "high": "high", "High": "high",
    "最低價": "low", "最低": "low", "low": "low", "Low": "low",
    "收盤價": "close", "收盤": "close", "close": "close", "Close": "close",
    "成交量": "volume", "量": "volume", "volume": "volume", "Volume": "volume",
}


def load_csv(path):
    for enc in ("utf-8-sig", "big5", "cp950"):
        try:
            df = pd.read_csv(path, encoding=enc)
            break
        except UnicodeDecodeError:
            continue
    df = df.rename(columns={c: COLS.get(c.strip(), c.strip()) for c in df.columns})
    need = ["date", "time", "open", "high", "low", "close", "volume"]
    miss = [c for c in need if c not in df.columns]
    if miss:
        sys.exit(f"CSV 缺少欄位：{miss}，目前欄位：{list(df.columns)}")
    df["time"] = df["time"].astype(str).str.replace(":", "").str.strip()
    df["time"] = df["time"].apply(lambda s: int(s.ljust(6, "0")) if len(s) <= 4 else int(s))
    for c in ["open", "high", "low", "close", "volume"]:
        df[c] = pd.to_numeric(df[c].astype(str).str.replace(",", ""), errors="coerce")
    return df.dropna().reset_index(drop=True)[need]


# ---------- 指標 ----------
def add_indicators(df, p):
    c = df["close"]
    mid = c.rolling(p.bb_len).mean()
    sd = c.rolling(p.bb_len).std(ddof=0)
    df["mid"] = mid
    df["up"] = mid + p.bb_dev * sd
    df["dn"] = mid - p.bb_dev * sd
    df["avgV"] = df["volume"].rolling(20).mean().shift(2)
    df["hiPrev"] = df["high"].rolling(p.lookback).max().shift(2)
    df["loPrev"] = df["low"].rolling(p.lookback).min().shift(2)
    h, l, v = df["high"], df["low"], df["volume"]
    df["shortSet"] = (((h.shift(1) >= df["up"].shift(1)) | (h.shift(1) >= df["hiPrev"]))
                      & (v.shift(1) >= df["avgV"] * p.vol_mul)
                      & (h <= h.shift(1)) & (c < l.shift(1)))
    df["longSet"] = (((l.shift(1) <= df["dn"].shift(1)) | (l.shift(1) <= df["loPrev"]))
                     & (v.shift(1) >= df["avgV"] * p.vol_mul)
                     & (l >= l.shift(1)) & (c > h.shift(1)))
    return df


# ---------- 模擬引擎 ----------
@dataclass
class Trade:
    side: int
    entry_date: str
    entry_time: int
    entry: float
    exit_date: str = ""
    exit_time: int = 0
    exit: float = 0.0
    reason: str = ""
    pnl: float = 0.0  # 淨損益（元）


def run(df, p, mode, ct):
    """mode = 'small'（小弟）或 'big'（大哥）"""
    df = add_indicators(df.copy(), p)
    warm = p.bb_len + p.lookback + 2
    trades = []
    pos, bars, ep = 0, 0, 0.0
    pending = None  # (目標部位, 原因)
    sig_dir, sig_lvl, sig_age = 0, 0.0, 0
    cur = None

    for i in range(len(df)):
        r = df.iloc[i]
        # 1) 開盤成交上一根的訂單
        if pending is not None:
            target, reason = pending
            pending = None
            px = r["open"]
            if pos != 0 and target == 0:
                fill = px - ct.slip_pts * pos  # 平多往下滑、平空往上滑
                cur.exit_date, cur.exit_time, cur.exit, cur.reason = r["date"], r["time"], fill, reason
                gross = (fill - cur.entry) * cur.side * ct.point_value
                cost = 2 * ct.fee + ct.tax_rate * ct.point_value * (cur.entry + fill)
                cur.pnl = gross - cost
                trades.append(cur)
                pos, cur = 0, None
            elif pos == 0 and target != 0:
                fill = px + ct.slip_pts * target
                pos, ep = target, fill
                cur = Trade(target, r["date"], r["time"], fill)

        if i < warm:
            continue

        t = int(r["time"])
        # 2) 大哥：記錄小弟訊號
        if mode == "big":
            if r["shortSet"]:
                sig_dir, sig_lvl, sig_age = -1, df["high"].iat[i - 1], 0
            elif r["longSet"]:
                sig_dir, sig_lvl, sig_age = 1, df["low"].iat[i - 1], 0
            elif sig_dir != 0:
                sig_age += 1
                if sig_age > p.wait_bars:
                    sig_dir = 0

        # 3) 收盤判斷
        c = r["close"]
        if pos != 0:
            bars += 1
            reason = None
            if mode == "small":
                if pos < 0:
                    if c >= ep + p.stop_pts: reason = "停損"
                    elif c <= r["mid"]: reason = "中軌停利"
                    elif bars >= p.max_bars_small: reason = "時間出場"
                else:
                    if c <= ep - p.stop_pts: reason = "停損"
                    elif c >= r["mid"]: reason = "中軌停利"
                    elif bars >= p.max_bars_small: reason = "時間出場"
            else:
                if pos > 0:
                    if c <= ep - p.big_stop: reason = "停損"
                    elif c >= ep + p.big_target: reason = "停利"
                    elif bars >= p.max_bars_big: reason = "時間出場"
                else:
                    if c >= ep + p.big_stop: reason = "停損"
                    elif c <= ep - p.big_target: reason = "停利"
                    elif bars >= p.max_bars_big: reason = "時間出場"
            if t >= p.flat_t:
                reason = reason or "收盤平倉"
            # 換日保護：下一根是不同日期時強制平倉
            if i + 1 < len(df) and df["date"].iat[i + 1] != r["date"]:
                reason = reason or "收盤平倉"
            if reason:
                pending = (0, reason)
        elif p.start_t <= t <= p.end_t:
            if mode == "small":
                if r["shortSet"] and c - r["mid"] >= p.min_room:
                    pending, bars = (-1, ""), 0
                elif r["longSet"] and r["mid"] - c >= p.min_room:
                    pending, bars = (1, ""), 0
            else:
                if sig_dir == -1 and c > sig_lvl + p.buffer:
                    pending, bars, sig_dir = (1, ""), 0, 0
                elif sig_dir == 1 and c < sig_lvl - p.buffer:
                    pending, bars, sig_dir = (-1, ""), 0, 0
    return trades


# ---------- 報表 ----------
def report(trades, ct):
    print(f"\n=== {ct.name} ===")
    if not trades:
        print("沒有交易")
        return
    pnl = np.array([t.pnl for t in trades])
    wins = pnl[pnl > 0]
    loss = pnl[pnl <= 0]
    eq = pnl.cumsum()
    mdd = (np.maximum.accumulate(np.r_[0, eq])[1:] - eq).max()
    pf = wins.sum() / -loss.sum() if loss.sum() < 0 else float("inf")
    print(f"交易次數：{len(pnl)}　勝率：{len(wins)/len(pnl)*100:.1f}%")
    print(f"淨損益：{pnl.sum():,.0f} 元　每筆期望值：{pnl.mean():,.1f} 元")
    print(f"平均獲利：{wins.mean() if len(wins) else 0:,.0f}　平均虧損：{loss.mean() if len(loss) else 0:,.0f}　獲利因子：{pf:.2f}")
    print(f"最大回撤：{mdd:,.0f} 元")
    reasons = pd.Series([t.reason for t in trades]).value_counts()
    print("出場原因：" + "、".join(f"{k} {v}" for k, v in reasons.items()))


def save_trades(trades, path):
    pd.DataFrame([t.__dict__ for t in trades]).rename(columns={
        "side": "方向", "entry_date": "進場日", "entry_time": "進場時間", "entry": "進場價",
        "exit_date": "出場日", "exit_time": "出場時間", "exit": "出場價",
        "reason": "出場原因", "pnl": "淨損益"}).to_csv(path, index=False, encoding="utf-8-sig")


# ---------- 模擬行情 ----------
def make_demo(days=60, seed=7):
    rng = random.Random(seed)
    rows, px = [], 43178.0
    for d in range(days):
        date = f"2026-{9 + d // 30:02d}-{d % 30 + 1:02d}"
        drift = rng.gauss(0, 0.3)
        for m in range(300):  # 08:46 ~ 13:45
            hh, mm = divmod(8 * 60 + 46 + m, 60)
            o = px
            spike = rng.random() < 0.03
            move = rng.gauss(drift, 6) + (rng.choice([-1, 1]) * rng.uniform(10, 25) if spike else 0)
            c = o + move
            h = max(o, c) + abs(rng.gauss(0, 3))
            l = min(o, c) - abs(rng.gauss(0, 3))
            v = int(abs(rng.gauss(800, 200)) * (rng.uniform(2.5, 5) if spike else 1))
            rows.append((date, hh * 10000 + mm * 100, round(o), round(h), round(l), round(c), v))
            px = c
    return pd.DataFrame(rows, columns=["date", "time", "open", "high", "low", "close", "volume"])


# ---------- 講義 p.61 單元測試 ----------
def selftest():
    p = Params()
    base = []
    # 暖身：43,140 附近窄幅整理
    for m in range(60):
        hh, mm = divmod(9 * 60 + m, 60)
        c = 43140 + (m % 3) - 1
        base.append(("2026-11-12", hh * 10000 + mm * 100, c, c + 2, c - 2, c, 200))
    t0 = 10 * 60
    path = [43145, 43150, 43157, 43163, 43170, 43174, 43177, 43179, 43180]  # 一路連外上攻
    for k, c in enumerate(path):
        hh, mm = divmod(t0 + k, 60)
        vol = 1200 if c == 43180 else 300  # 第10次 43,180 爆量
        base.append(("2026-11-12", hh * 10000 + mm * 100, c - 3, c + 1, c - 4, c, vol))
    # 推不動：沒創新高、跌破前一根低點 → 小弟空
    after = [43170, 43165, 43151, 43138, 43124, 43118, 43115, 43120, 43125, 43130, 43128, 43126]
    prev_close = 43180
    for k, c in enumerate(after):
        hh, mm = divmod(t0 + len(path) + k, 60)
        o = prev_close
        base.append(("2026-11-12", hh * 10000 + mm * 100, o, max(o, c) + 1, min(o, c) - 1, c, 500))
        prev_close = c
    df = pd.DataFrame(base, columns=["date", "time", "open", "high", "low", "close", "volume"])
    tr = run(df, p, "small", TMF)
    assert tr, "應該出現小弟空單"
    t = tr[0]
    assert t.side == -1, "方向應為空"
    assert t.reason in ("中軌停利", "時間出場"), t.reason
    print(f"小弟：{t.entry_time} 空 @ {t.entry:.0f} → {t.exit_time} {t.reason} @ {t.exit:.0f}，淨損益 {t.pnl:,.1f} 元")

    # 大哥：同一個爆量高點，之後反而站上 43,180+5 → 大哥做多
    up_after = [43172, 43178, 43184, 43188, 43195, 43205, 43215, 43222, 43228, 43230,
                43232, 43231, 43233, 43234, 43236, 43238, 43240, 43241]
    rows = base[:60 + len(path)]
    prev_close = 43180
    for k, c in enumerate(up_after):
        hh, mm = divmod(t0 + len(path) + k, 60)
        o = prev_close
        rows.append(("2026-11-12", hh * 10000 + mm * 100, o, max(o, c) + 1, min(o, c) - 1, c, 500))
        prev_close = c
    df2 = pd.DataFrame(rows, columns=df.columns)
    small = run(df2, p, "small", TMF)
    big = run(df2, p, "big", MTX)
    assert small and small[0].reason == "停損", "小弟應該停損"
    assert big and big[0].side == 1, "大哥應該做多"
    print(f"小弟失敗：{small[0].reason}，淨損益 {small[0].pnl:,.1f} 元")
    print(f"大哥：{big[0].entry_time} 多 @ {big[0].entry:.0f} → {big[0].reason} @ {big[0].exit:.0f}，淨損益 {big[0].pnl:,.1f} 元")
    print("單元測試通過")


def main():
    p = Params()
    if "--selftest" in sys.argv:
        selftest()
        return
    if "--demo" in sys.argv:
        df = make_demo()
        print("（模擬行情：只用來確認程式邏輯，數字不代表真實績效）")
    elif len(sys.argv) > 1:
        df = load_csv(sys.argv[1])
        print(f"資料：{df['date'].iat[0]} ~ {df['date'].iat[-1]}，共 {len(df):,} 根 1 分 K")
    else:
        print(__doc__)
        return
    small = run(df, p, "small", TMF)
    big = run(df, p, "big", MTX)
    report(small, TMF)
    report(big, MTX)
    save_trades(small, "交易明細_小弟.csv")
    save_trades(big, "交易明細_大哥.csv")
    print("\n交易明細已存成 交易明細_小弟.csv、交易明細_大哥.csv")


if __name__ == "__main__":
    main()
