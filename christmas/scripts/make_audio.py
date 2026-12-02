"""產生動畫用的音樂與音效（全部程式合成，無版權問題）。

- public/jingle.wav   ：鈴鐺版〈Jingle Bells〉副歌（1857 年作品，已屬公有領域）
- public/sfx/pop.wav  ：角色落地「咚」
- public/sfx/ding.wav ：結尾「叮～」

用法：python3 scripts/make_audio.py
"""
import os
import wave

import numpy as np

SR = 44100
ROOT = os.path.join(os.path.dirname(__file__), "..", "public")

NOTE = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}


def freq(name: str) -> float:
    # 例："E5"、"C4"
    semis = NOTE[name[0]] + (int(name[1]) - 4) * 12
    return 440.0 * 2 ** (semis / 12)


def bell(f: float, dur: float, amp: float = 0.3) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    partials = [(1, 1.0, 2.2), (2.0, 0.5, 3.5), (3.01, 0.25, 5), (4.2, 0.15, 7)]
    out = np.zeros_like(t)
    for ratio, a, decay in partials:
        out += a * np.sin(2 * np.pi * f * ratio * t) * np.exp(-decay * t)
    attack = np.minimum(1, t / 0.004)
    return amp * out * attack


def soft_bass(f: float, dur: float, amp: float = 0.18) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1, t / 0.01) * np.exp(-3 * t)
    return amp * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env


def shaker(dur: float, amp: float = 0.05, seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    noise = np.diff(noise, prepend=0)  # 簡易高通，聽起來像鈴鐺沙沙聲
    t = np.arange(n) / SR
    return amp * noise * np.exp(-40 * t)


def add(buf: np.ndarray, sig: np.ndarray, at: float) -> None:
    i = int(at * SR)
    j = min(len(buf), i + len(sig))
    if i < len(buf):
        buf[i:j] += sig[: j - i]


def write(path: str, data: np.ndarray) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = data / max(1e-9, np.max(np.abs(data))) * 0.85
    pcm = (data * 32767).astype(np.int16)
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    print("wrote", os.path.relpath(path))


# 〈Jingle Bells〉副歌：(音, 拍數)，休止符用 "R"
CHORUS_A = [
    ("E5", 1), ("E5", 1), ("E5", 2),
    ("E5", 1), ("E5", 1), ("E5", 2),
    ("E5", 1), ("G5", 1), ("C5", 1.5), ("D5", 0.5),
    ("E5", 4),
    ("F5", 1), ("F5", 1), ("F5", 1.5), ("F5", 0.5),
    ("F5", 1), ("E5", 1), ("E5", 1), ("E5", 0.5), ("E5", 0.5),
]
END_1 = [("E5", 1), ("D5", 1), ("D5", 1), ("E5", 1), ("D5", 2), ("G5", 2)]
END_2 = [("G5", 1), ("G5", 1), ("F5", 1), ("D5", 1), ("C5", 4)]
MELODY = (CHORUS_A + END_1 + CHORUS_A + END_2) * 2

# 每小節的和弦根音（16 小節一輪）
BASS_BARS = ["C3", "C3", "C3", "C3", "F2", "C3", "D3", "G2",
             "C3", "C3", "C3", "C3", "F2", "C3", "G2", "C3"] * 2

BPM = 150
BEAT = 60 / BPM


def make_jingle() -> None:
    total_beats = sum(b for _, b in MELODY)
    dur = total_beats * BEAT + 3
    buf = np.zeros(int(SR * dur))
    t = 0.0
    for name, beats in MELODY:
        if name != "R":
            add(buf, bell(freq(name), 2.5), t)
            add(buf, bell(freq(name) * 2, 1.2, amp=0.06), t)  # 高八度亮一點
        t += beats * BEAT
    for bar, root in enumerate(BASS_BARS):
        for beat in (0, 2):
            add(buf, soft_bass(freq(root), BEAT * 2), (bar * 4 + beat) * BEAT)
    for k in range(int(total_beats * 2)):
        add(buf, shaker(0.12, amp=0.07 if k % 2 else 0.04, seed=k), k * BEAT / 2)
    write(os.path.join(ROOT, "jingle.wav"), buf)


def make_pop() -> None:
    dur = 0.35
    t = np.arange(int(SR * dur)) / SR
    f = 380 * np.exp(-9 * t) + 90  # 往下滑的音高，像「咚」
    phase = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(phase) * np.exp(-11 * t) * np.minimum(1, t / 0.003)
    write(os.path.join(ROOT, "sfx", "pop.wav"), sig)


def make_ding() -> None:
    buf = np.zeros(int(SR * 3))
    add(buf, bell(freq("C6"), 3, amp=0.5), 0)
    add(buf, bell(freq("G6"), 3, amp=0.25), 0.02)
    add(buf, bell(freq("E7"), 2, amp=0.12), 0.04)
    write(os.path.join(ROOT, "sfx", "ding.wav"), buf)


if __name__ == "__main__":
    make_jingle()
    make_pop()
    make_ding()
