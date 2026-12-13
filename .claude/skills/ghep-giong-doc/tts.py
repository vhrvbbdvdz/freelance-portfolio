#!/usr/bin/env python3
"""Đọc kịch bản tiếng Việt thành giọng nói (Piper, chạy offline) và tạo phụ đề .srt.

Dùng:  python3 tts.py <kich-ban.md> <thu-muc-ra> [--speed 1.0] [--until "---"] [--gap-line 0.35] [--gap-section 0.9]
Ra:    giong-doc.wav, giong-doc.mp3 (nếu có ffmpeg), phu-de.srt
"""
import argparse, os, re, shutil, subprocess, sys, tempfile, urllib.request, wave

VOICE = "vi_VN-vais1000-medium"
BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/"
CACHE = os.path.expanduser("~/.cache/piper")
GAP_LINE, GAP_SECTION = 0.35, 0.9  # giây nghỉ giữa câu / giữa đoạn


def extract(text, until="---"):
    """Trả về danh sách đoạn, mỗi đoạn là danh sách câu cần đọc."""
    sections, cur, started = [], [], False
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("#"):
            if cur:
                sections.append(cur)
            cur, started = [], True
            continue
        if started and until and line == until:
            break
        if not line or re.match(r"^(\[|>|\||```|- |\d+\. )", line):
            continue  # bỏ ghi chú B-ROLL, trích dẫn, bảng, danh sách
        line = re.sub(r"\*\*[^*]*:\*\*\s*", "", line)  # bỏ nhãn kiểu **Ví dụ:**
        line = re.sub(r"[*_`]", "", line).strip()
        if line:
            cur.append(line)
    if cur:
        sections.append(cur)
    return sections


def voice_path():
    os.makedirs(CACHE, exist_ok=True)
    for ext in (".onnx", ".onnx.json"):
        p = os.path.join(CACHE, VOICE + ext)
        if not os.path.exists(p):
            print("Tải giọng đọc:", VOICE + ext, file=sys.stderr)
            urllib.request.urlretrieve(BASE + VOICE + ext, p + ".part")
            os.replace(p + ".part", p)
    return os.path.join(CACHE, VOICE + ".onnx")


def fmt(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("outdir")
    ap.add_argument("--speed", type=float, default=1.0, help=">1 đọc nhanh hơn")
    ap.add_argument("--until", default="---", help="dừng đọc ở dòng này")
    ap.add_argument("--gap-line", type=float, default=GAP_LINE, help="giây nghỉ giữa câu")
    ap.add_argument("--gap-section", type=float, default=GAP_SECTION, help="giây nghỉ giữa đoạn")
    a = ap.parse_args()

    sections = extract(open(a.script, encoding="utf-8").read(), a.until)
    if not sections:
        sys.exit("Không tìm thấy câu nào để đọc.")
    model = voice_path()
    os.makedirs(a.outdir, exist_ok=True)
    out_wav = os.path.join(a.outdir, "giong-doc.wav")
    srt, t, n, params, frames = [], 0.0, 0, None, []

    with tempfile.TemporaryDirectory() as tmp:
        for si, sec in enumerate(sections):
            for li, sentence in enumerate(sec):
                f = os.path.join(tmp, f"{si}_{li}.wav")
                subprocess.run([sys.executable, "-m", "piper", "-m", model, "-f", f,
                                "--length-scale", str(1 / a.speed)],
                               input=sentence.encode(), check=True, capture_output=True)
                with wave.open(f) as w:
                    params = params or w.getparams()
                    data = w.readframes(w.getnframes())
                    dur = w.getnframes() / w.getframerate()
                gap = a.gap_section if li == len(sec) - 1 else a.gap_line
                silence = b"\0" * int(gap * params.framerate) * params.sampwidth * params.nchannels
                frames += [data, silence]
                n += 1
                srt.append(f"{n}\n{fmt(t)} --> {fmt(t + dur)}\n{sentence}\n")
                t += dur + gap

    with wave.open(out_wav, "wb") as w:
        w.setparams(params)
        w.writeframes(b"".join(frames))
    open(os.path.join(a.outdir, "phu-de.srt"), "w", encoding="utf-8").write("\n".join(srt))
    if shutil.which("ffmpeg"):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", out_wav, "-b:a", "128k",
                        os.path.join(a.outdir, "giong-doc.mp3")], check=True)
    print(f"Xong: {n} câu, {t:.1f} giây -> {a.outdir}")


if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        s = extract("# T\n## A\nCâu một.\n[B-ROLL: x]\n**Ví dụ:** Câu hai.\n## B\n- bỏ\nCâu ba.\n---\n## C\nKhông đọc.")
        assert s == [["Câu một.", "Câu hai."], ["Câu ba."]], s
        assert fmt(3661.5) == "01:01:01,500"
        print("selftest ok")
    else:
        main()
