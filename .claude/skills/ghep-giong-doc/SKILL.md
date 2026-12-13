---
name: ghep-giong-doc
description: Đọc kịch bản YouTube tiếng Việt thành giọng nói (tệp mp3/wav) và tạo phụ đề .srt có mốc thời gian, miễn phí, chạy ngay trên máy (Piper). Dùng khi người dùng cần giọng đọc, lồng tiếng, đọc kịch bản, tạo voiceover hoặc phụ đề cho video.
---

# Ghép giọng đọc tiếng Việt

Biến tệp kịch bản (.md hoặc .txt) thành:
- `giong-doc.mp3` và `giong-doc.wav`: giọng đọc cả bài, có nghỉ giữa câu và giữa các đoạn
- `phu-de.srt`: phụ đề khớp từng câu, dùng cho hyperframes, CapCut hoặc để cắt Shorts

## Cách chạy

```bash
pip install -q "piper-tts<2"     # lần đầu trong máy mới
python3 .claude/skills/ghep-giong-doc/tts.py <kich-ban.md> <thu-muc-ra> [--speed 1.1]
```

- Lần đầu chạy, công cụ tự tải giọng `vi_VN-vais1000-medium` (khoảng 60 MB) về `~/.cache/piper`. Việc tải cần mạng mở hai địa chỉ `huggingface.co` và `us.aws.cdn.hf.co`. Môi trường `freelance-portfolio` đã mở sẵn hai địa chỉ này.
- `--speed`: lớn hơn 1 thì đọc nhanh hơn. Giọng đọc tin tức nên để 1.0–1.15.
- `--until`: dừng đọc ở dòng này. Mặc định là dòng `---` đầu tiên, nên danh sách cần kiểm tra và phần đóng gói phía sau không bị đọc.
- `--gap-line`, `--gap-section`: số giây nghỉ giữa câu và giữa đoạn (mặc định 0,35 và 0,9). Phim tài liệu dài nên để khoảng 0,8 và 4.

## Kịch bản cần viết thế nào để đọc đúng

- Chỉ đọc các dòng nằm dưới tiêu đề `#` đầu tiên.
- Không đọc: dòng tiêu đề `#`, ghi chú `[B-ROLL: ...]`, dòng trích dẫn `>`, bảng `|`, danh sách bắt đầu bằng `- ` hoặc `1. `.
- Nhãn `**Ví dụ:**` bị bỏ đi, phần chữ phía sau vẫn được đọc.
- Viết số và đơn vị theo cách muốn nghe. Ví dụ, viết "70 phân" thay cho "70cm", "4,8 mét" thay cho "4.8m". Công cụ đọc nguyên chữ, không tự đổi ký hiệu.

## Sau khi chạy

1. Gửi tệp `giong-doc.mp3` cho người dùng nghe thử (dùng SendUserFile).
2. Nói tổng thời lượng thật. Thời lượng này thường ngắn hơn ước đoán trong kịch bản, nên sửa lại các mốc chương trong phần mô tả.
3. Muốn dựng phim: chuyển `giong-doc.wav` và `phu-de.srt` sang kỹ năng **hyperframes**.

## Giới hạn

- Chỉ có một giọng, ngữ điệu đều, nghe vẫn ra là máy đọc. Hợp để làm bản nháp hoặc video kiểu giải thích. Muốn giọng tự nhiên hơn thì tự thu giọng hoặc dùng dịch vụ trả phí.
- Tên riêng nước ngoài (Meganeura, Paraceratherium) có thể bị đọc sai. Nghe lại; nếu sai, viết lại theo cách đọc tiếng Việt, ví dụ "Mê-ga-nơ-ra".
- Giọng `vais1000` được tạo từ bộ dữ liệu VAIS-1000, giấy phép CC BY 4.0: được dùng cả cho video kiếm tiền, nhưng phải ghi nguồn. Thêm vào phần mô tả video dòng: "Giọng đọc: Piper TTS, giọng vais1000 (bộ dữ liệu VAIS-1000, CC BY 4.0)".

## Kiểm tra nhanh

`python3 .claude/skills/ghep-giong-doc/tts.py --selftest`
