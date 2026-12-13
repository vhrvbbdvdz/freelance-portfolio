#!/usr/bin/env python3
"""Chuẩn bị dữ liệu cho phim 30 phút (HanhTrinh) sau khi đã tạo giọng đọc.

Chạy từ thư mục video:  python3 scripts/chuan-bi-hanh-trinh.py
- src/captions-30.json: phụ đề kèm số chương (ch), lấy từ kịch bản + phu-de.srt
- public/hanh-trinh-giong-doc.mp3: giọng đọc
- public/hanh-trinh-nhac-nen.mp3: nhạc nền, búa gõ ở đầu mỗi chương
"""
import json, os, shutil, subprocess, sys

ROOT = "../../phim-30-phut"
sys.path.insert(0, "../../.claude/skills/ghep-giong-doc")
from tts import extract  # cùng cách tách câu với lúc tạo giọng, nên số câu luôn khớp

sections = extract(open(f"{ROOT}/kich-ban.md", encoding="utf-8").read())
chapter_of = [ch for ch, sec in enumerate(sections) for _ in sec]


def ms(t):
    h, m, r = t.split(":")
    s, milli = r.split(",")
    return ((int(h) * 60 + int(m)) * 60 + int(s)) * 1000 + int(milli)


blocks = open(f"{ROOT}/giong-doc/phu-de.srt", encoding="utf-8").read().strip().split("\n\n")
assert len(blocks) == len(chapter_of), (len(blocks), len(chapter_of))
caps = []
for b, ch in zip(blocks, chapter_of):
    lines = b.split("\n")
    a, c = lines[1].split(" --> ")
    caps.append({"text": " ".join(lines[2:]), "startMs": ms(a), "endMs": ms(c), "ch": ch})
json.dump(caps, open("src/captions-30.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)

shutil.copy(f"{ROOT}/giong-doc/giong-doc.mp3", "public/hanh-trinh-giong-doc.mp3")
dur = caps[-1]["endMs"] / 1000 + 5
starts = sorted({c["startMs"] / 1000 for c, p in zip(caps, [None] + caps) if p is None or c["ch"] != p["ch"]})
subprocess.run([sys.executable, "scripts/tao-nhac-nen.py", "--dur", f"{dur:.2f}",
                "--hits", ",".join(f"{s:.2f}" for s in starts[1:]), "--out", "public/hanh-trinh-nhac-nen.mp3"], check=True)
os.remove("public/hanh-trinh-nhac-nen.wav")
print(f"{len(caps)} câu, {len(sections)} chương, {dur / 60:.1f} phút")
