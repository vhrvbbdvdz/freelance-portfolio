#!/usr/bin/env python3
"""Tạo nhạc nền tự tổng hợp (không bản quyền) cho phim "Cây thước đá".

Dùng: python3 scripts/tao-nhac-nen.py [--dur 105] [--hits 20.6,45.2] [--out public/nhac-nen.mp3]
Nền: hợp âm trầm, chậm (Am - F - C - G, mỗi hợp âm 8 giây).
Tiếng búa đá: đúng lúc máy quay dừng ở mỗi lớp đá và lúc hiện số 1-2-3.
"""
import argparse, subprocess, wave
import numpy as np

SR = 44100
DUR = 105.0
# Khớp với CAM trong src/CayThuocDa.tsx (lúc máy quay tới nơi) và số tóm tắt.
HITS = [20.6, 45.2, 64.2, 78.2, 87.3, 90.0, 92.6]
CHORDS = [  # tần số (Hz), quãng thấp
    [110.00, 130.81, 164.81],  # La thứ
    [87.31, 110.00, 130.81],   # Fa
    [65.41, 98.00, 130.81],    # Đô
    [98.00, 123.47, 146.83],   # Sol
]
CHORD_LEN = 8.0

ap = argparse.ArgumentParser()
ap.add_argument("--dur", type=float, default=DUR)
ap.add_argument("--hits", default=",".join(map(str, HITS)))
ap.add_argument("--out", default="public/nhac-nen.mp3")
A = ap.parse_args()
DUR = A.dur
HITS = [float(x) for x in A.hits.split(",") if x]
t = np.arange(int(SR * DUR)) / SR


def pad():
    out = np.zeros_like(t)
    n = int(np.ceil(DUR / CHORD_LEN)) + 1
    for k in range(n):
        start = k * CHORD_LEN - 1.0  # chồng 1 giây cho chuyển hợp âm mềm
        seg = (t >= start) & (t < start + CHORD_LEN + 2.0)
        local = t[seg] - start
        env = np.clip(local / 2.0, 0, 1) * np.clip((CHORD_LEN + 2.0 - local) / 2.0, 0, 1)
        for f in CHORDS[k % len(CHORDS)]:
            for detune in (-0.6, 0.6):  # hai sóng hơi lệch cho tiếng dày
                out[seg] += env * np.sin(2 * np.pi * (f + detune) * t[seg])
    drone = 0.6 * np.sin(2 * np.pi * 55.0 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.05 * t))
    return out / 6 + drone / 3


def hits():
    out = np.zeros_like(t)
    rng = np.random.default_rng(7)  # cố định để lần nào tạo cũng giống nhau
    L = int(0.35 * SR)
    lt = np.arange(L) / SR
    thump = np.sin(2 * np.pi * 70 * lt) * np.exp(-lt * 18)
    click = rng.standard_normal(L) * np.exp(-lt * 90)
    click = np.convolve(click, np.ones(8) / 8, mode="same")  # làm tròn tiếng
    sound = thump + 0.5 * click
    for h in HITS:
        i = int(h * SR)
        out[i:i + L] += sound[: len(out) - i]
    return out


def main():
    mix = 0.55 * pad() + 0.9 * hits()
    fade = np.clip(t / 2.0, 0, 1) * np.clip((DUR - t) / 3.0, 0, 1)
    mix *= fade
    mix = mix / np.max(np.abs(mix)) * 0.5  # đỉnh khoảng -6 dB
    pcm = (mix * 32767).astype(np.int16)
    tmp = A.out[:-4] + ".wav"
    with wave.open(tmp, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp,
                    "-b:a", "128k", A.out], check=True)
    assert abs(len(pcm) / SR - DUR) < 0.01
    print("Xong:", A.out)


if __name__ == "__main__":
    main()
