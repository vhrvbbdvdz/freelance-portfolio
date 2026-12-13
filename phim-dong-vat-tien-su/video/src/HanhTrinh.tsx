import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import caps from "./captions-30.json";
import { Captions, FPS } from "./CayThuocDa";
import { Chicken, Elephant, Human, Mammoth, Meganeura, Paraceratherium, Pigeon, Pyramid, Theropod } from "./silhouettes";
import { Anomalocaris, Archaeopteryx, Arthropleura, Asteroid, Dimetrodon, Megalodon, Mosasaurus, Sauropod, Tiktaalik, Volcano } from "./silhouettes2";

// Mỗi câu thoại: { text, startMs, endMs, ch } (ch = số chương, từ 0).
type Cap = { text: string; startMs: number; endMs: number; ch: number };
const CAPS = caps as Cap[];
export const HANH_TRINH_DURATION = Math.ceil((CAPS[CAPS.length - 1].endMs / 1000 + 5) * FPS);
const FONT = "Inter, 'DejaVu Sans', sans-serif";
const W = 1920;
const H = 1080;
const ACCENT = "#E26D5A";

const chStart = (ch: number) => CAPS.find((c) => c.ch === ch)!.startMs / 1000;
// Giây bắt đầu của câu đầu tiên trong chương `ch` có chứa `text`: hình luôn khớp lời đọc.
const at = (ch: number, text: string) => {
  const c = CAPS.find((x) => x.ch === ch && x.text.includes(text));
  if (!c) throw new Error(`Không tìm thấy câu "${text}" trong chương ${ch}`);
  return c.startMs / 1000;
};

type Animal = { from?: string; C: React.FC<{ width: number; color: string }>; width: number; bottom?: number; scaleRef?: boolean };
type Chapter = { title: string; name: string; myaLabel: string; mya: number; sky: string; ground: string; ink: string; animals: Animal[]; facts: [string, string][] };

// Dữ kiện trên màn hình: [đoạn câu thoại kích hoạt, chữ hiện ra]. Mọi số liệu đã kiểm tra trong phim-30-phut/kich-ban.md.
const CHAPTERS: Chapter[] = [
  { title: "", name: "", myaLabel: "", mya: 0, sky: "#16202B", ground: "#0F161E", ink: "#E9E2C9", animals: [], facts: [["mười hai chặng", "12 chặng · 500 triệu năm"]] },
  { title: "Chặng 1", name: "Bùng nổ kỷ Cambri", myaLabel: "≈ 540 triệu năm trước", mya: 540, sky: "#1E4A5F", ground: "#173847", ink: "#E9E2C9",
    animals: [{ C: Anomalocaris, width: 760, bottom: 620 }],
    facts: [["khoảng hai mươi lăm triệu năm, mọi thứ", "Trong ≈ 25 triệu năm"], ["Những hóa thạch đầu tiên ở đây", "Burgess · Canada · 1909"], ["bãi hóa thạch Trừng Giang", "Trừng Giang · gần 200 loài"], ["Anomalocaris dài khoảng một mét", "Anomalocaris ≈ 1 m"], ["Có thể vụ bùng nổ", "Có thật sự đột ngột? Còn tranh cãi"]] },
  { title: "Chặng 2", name: "Con cá có cổ", myaLabel: "≈ 375 triệu năm trước", mya: 375, sky: "#2D5A57", ground: "#3E4B33", ink: "#E9E2C9",
    animals: [{ C: Tiktaalik, width: 860, bottom: 760 }],
    facts: [["Năm 2004", "Đảo Ellesmere · Canada · 2004"], ["Đây là cái cổ đầu tiên", "Cái cổ đầu tiên"], ["bản phác thảo đầu tiên", "Vây cá → cánh tay"]] },
  { title: "Chặng 3", name: "Rừng than đá", myaLabel: "≈ 300 triệu năm trước", mya: 300, sky: "#3E4B33", ground: "#2B2A1E", ink: "#E9E2C9",
    animals: [{ C: Meganeura, width: 640, bottom: 640 }, { from: "Tên của nó là Arthropleura", C: Arthropleura, width: 900, bottom: 820 }],
    facts: [["Sải cánh của nó khoảng bảy mươi", "Meganeura: sải cánh ≈ 70 cm"], ["hai mét sáu", "Arthropleura: ≈ 2,6 m · ≈ 50 kg"], ["Đến năm 2024", "2024: lần đầu thấy rõ cái đầu"], ["Nhưng giả thuyết này có một điểm yếu", "Giả thuyết ô-xy: còn tranh cãi"]] },
  { title: "Chặng 4", name: "Cánh buồm và Đại tuyệt chủng", myaLabel: "≈ 290 – 252 triệu năm trước", mya: 270, sky: "#8E5E3C", ground: "#6E4529", ink: "#F1E4C8",
    animals: [{ C: Dimetrodon, width: 820 }, { from: "Khoảng hai trăm năm mươi hai triệu", C: Volcano, width: 760 }],
    facts: [["Nhưng Dimetrodon không phải", "Không phải khủng long"], ["Còn bất ngờ hơn", "Gần thú có vú hơn"], ["Khoảng hai trăm năm mươi hai triệu", "252 triệu năm trước"], ["tám mươi mốt", "81–94% loài biển biến mất"], ["Trên cạn, khoảng bảy mươi", "≈ 70% họ động vật trên cạn"]] },
  { title: "Chặng 5", name: "Những con khủng long đầu tiên", myaLabel: "≈ 230 triệu năm trước", mya: 230, sky: "#C4703F", ground: "#8E4A2A", ink: "#2A1A10",
    animals: [{ C: Theropod, width: 420, scaleRef: true }],
    facts: [["Nó sống khoảng hai trăm hai mươi tám", "Eoraptor · ≈ 228 triệu năm"], ["Eoraptor chỉ dài", "Dài ≈ 1 m"], ["chỉ khoảng sáu phần trăm", "Chỉ ≈ 6% là khủng long"]] },
  { title: "Chặng 6", name: "Những người khổng lồ cổ dài", myaLabel: "Kỷ Jura – Phấn trắng", mya: 150, sky: "#9BB07A", ground: "#5E6B3A", ink: "#2A2A18",
    animals: [{ C: Sauropod, width: 900, scaleRef: true }],
    facts: [["Các ước tính cho Brachiosaurus", "Brachiosaurus: ≈ 28–46 tấn"], ["Một ước tính năm 2019", "Argentinosaurus: 65–75 tấn"], ["Còn chiều dài", "Dài ≈ 30–40 m (còn tranh cãi)"], ["bằng khoảng mười con voi", "≈ 10 con voi"]] },
  { title: "Chặng 7", name: "Từ khủng long đến chim", myaLabel: "≈ 150 triệu năm trước", mya: 150, sky: "#D9C9A0", ground: "#A8956A", ink: "#2A1A10",
    animals: [{ C: Archaeopteryx, width: 640, bottom: 700 }, { from: "Một trong số đó là Yutyrannus", C: Theropod, width: 860 }],
    facts: [["Năm 1861", "Solnhofen · Đức · 1861"], ["Nhưng nó lại có hàm", "Có răng · có móng · có lông"], ["Nó sống khoảng một trăm hai mươi lăm", "Yutyrannus · ≈ 125 triệu năm"], ["Ngày nay, các nhà khoa học xếp chim", "Chim = khủng long"]] },
  { title: "Chặng 8", name: "Bạo chúa", myaLabel: "Cuối kỷ Phấn trắng", mya: 68, sky: "#6B3A2E", ground: "#4A2620", ink: "#F1E4C8",
    animals: [{ C: Theropod, width: 1000, scaleRef: true }],
    facts: [["Bộ xương này còn", "Sue · 1990 · ≈ 85% bộ xương"], ["Và nặng khoảng chín tấn", "≈ 12 m · ≈ 9 tấn"], ["Họ ước tính lực cắn", "Lực cắn ≈ 35.000–57.000 N"], ["có lông không", "Có lông không? Còn nghiên cứu"]] },
  { title: "Chặng 9", name: "Quái vật biển", myaLabel: "Biển tiền sử", mya: 40, sky: "#14324A", ground: "#0E2436", ink: "#DCE8EE",
    animals: [{ C: Mosasaurus, width: 980, bottom: 680 }, { from: "Hàng chục triệu năm sau, một con cá mập", C: Megalodon, width: 1000, bottom: 700 }],
    facts: [["Năm 1764", "Maastricht · Hà Lan · 1764"], ["Con lớn nhất có lẽ", "Mosasaurus ≈ 11–12 m"], ["Megalodon sống từ", "15 – 3,6 triệu năm trước"], ["Một nghiên cứu năm 2025", "Ước tính 2025: ≈ 16 m"], ["có thể dài đến khoảng hai mươi bốn", "Tối đa ≈ 24 m? Còn tranh cãi"]] },
  { title: "Chặng 10", name: "Ngày thiên thạch rơi", myaLabel: "66 triệu năm trước", mya: 66, sky: "#2A1B2E", ground: "#1C1220", ink: "#F1E4C8",
    animals: [{ C: Asteroid, width: 560, bottom: 700 }, { from: "Đó là chim.", C: Chicken, width: 440 }],
    facts: [["rộng khoảng mười ki-lô-mét", "Thiên thạch ≈ 10 km"], ["rộng khoảng hai trăm", "Hố Chicxulub ≈ 200 km"], ["bảy mươi lăm phần trăm", "≈ 75% loài biến mất"], ["khoảng năm dòng chim", "Chỉ ≈ 5 dòng chim sống sót"]] },
  { title: "Chặng 11", name: "Thời đại của thú", myaLabel: "≈ 34 – 23 triệu năm trước", mya: 30, sky: "#DDA86E", ground: "#A8703F", ink: "#3B2414",
    animals: [{ C: Paraceratherium, width: 640, scaleRef: true }],
    facts: [["Vai của nó cao", "Vai ≈ 4,8 m"], ["nặng khoảng mười lăm", "≈ 15–20 tấn"], ["năm 1846", "Pakistan · 1846"]] },
  { title: "Chặng 12", name: "Kỷ băng hà", myaLabel: "≈ 10.000 – 4.000 năm trước", mya: 0.01, sky: "#C9D6DF", ground: "#EEF2F4", ink: "#23303A",
    animals: [{ C: Mammoth, width: 620 }, { from: "Lúc đó, kim tự tháp Giza", C: Pyramid, width: 700 }],
    facts: [["cả khí hậu thay đổi", "Khí hậu + con người"], ["Đảo Wrangel", "Đảo Wrangel"], ["không quá tám con", "Bắt đầu từ ≤ 8 con"], ["Những con voi ma mút cuối cùng còn sống đến", "≈ 4.000 năm trước"]] },
  { title: "Chặng 13", name: "Làm sao chúng ta biết?", myaLabel: "Khoa học hóa thạch", mya: 0, sky: "#4A3F33", ground: "#2E271F", ink: "#F1E4C8",
    animals: [{ C: Sauropod, width: 820 }, { from: "Và tro núi lửa chính là", C: Volcano, width: 700 }, { from: "Với megalodon, họ dựa", C: Megalodon, width: 900, bottom: 700 }, { from: "Đó là gen.", C: Mammoth, width: 620 }],
    facts: [["Chỉ khi nó bị vùi", "Bị vùi thật nhanh → hóa thạch"], ["Và tro núi lửa chính là", "Tro núi lửa = đồng hồ"], ["dùng độ dày xương chân", "Xương chân → cân nặng"], ["Đó là gen.", "Gen cổ: chỉ với loài gần đây"], ["khoa học luôn tự sửa sai", "Khoa học luôn tự sửa sai"]] },
  { title: "", name: "", myaLabel: "", mya: 0, sky: "#16202B", ground: "#0F161E", ink: "#E9E2C9", animals: [], facts: [] },
];

const useT = () => useCurrentFrame() / FPS;
const useIn = (sec: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - sec * fps, fps, config: { damping: 200 } });
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const currentCh = (t: number) => {
  let ch = 0;
  for (let i = 0; i < CHAPTERS.length; i++) if (t >= chStart(i)) ch = i;
  return ch;
};

// Mở đầu: con số năm chạy ngược từ 100 đến 540 triệu.
const TimeMachine: React.FC = () => {
  const t = useT();
  const end = at(0, "cỗ máy dừng lại");
  const years = Math.round(10 ** interpolate(t, [2, end + 2], [2, Math.log10(540e6)], clamp));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", color: "#E9E2C9", fontFamily: FONT }}>
      <div style={{ fontSize: 150, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{years.toLocaleString("de-DE")}</div>
      <div style={{ fontSize: 56, fontWeight: 700, opacity: 0.8 }}>năm trước</div>
    </div>
  );
};

// Thanh thời gian phía trên, thang logarit: 540 triệu năm → 4.000 năm trước.
const Timeline: React.FC<{ ch: number }> = ({ ch }) => {
  const t = useT();
  const x = (mya: number) => 160 + ((Math.log10(540) - Math.log10(mya)) / (Math.log10(540) - Math.log10(0.004))) * 1600;
  const prev = CHAPTERS[Math.max(1, ch - 1)].mya;
  const cur = CHAPTERS[ch].mya;
  const p = interpolate(t, [chStart(ch), chStart(ch) + 2.5], [0, 1], clamp);
  const mx = cur ? x(prev) + (x(cur) - x(prev)) * p : 0;
  if (!cur) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: 120 }}>
      <div style={{ position: "absolute", left: 160, top: 50, width: 1600, height: 6, background: "rgba(255,255,255,0.35)" }} />
      <div style={{ position: "absolute", left: mx - 14, top: 39, width: 28, height: 28, borderRadius: 14, background: ACCENT }} />
      <div style={{ position: "absolute", left: 160, top: 66, color: "rgba(255,255,255,0.75)", fontFamily: FONT, fontSize: 28, fontWeight: 700 }}>540 triệu năm trước</div>
      <div style={{ position: "absolute", right: 160, top: 66, color: "rgba(255,255,255,0.75)", fontFamily: FONT, fontSize: 28, fontWeight: 700 }}>hôm nay</div>
    </div>
  );
};

// Thẻ tên chương: hiện to ở giữa 4 giây đầu chương, rồi thu về góc trái.
const ChapterTitle: React.FC<{ ch: number }> = ({ ch }) => {
  const c = CHAPTERS[ch];
  const t = useT();
  const s0 = chStart(ch);
  const p = useIn(s0);
  const shrink = interpolate(t, [s0 + 4, s0 + 5], [0, 1], clamp);
  if (!c.title) return null;
  const scale = 1 - 0.55 * shrink;
  return (
    <div style={{ position: "absolute", left: interpolate(shrink, [0, 1], [W / 2, 120]), top: interpolate(shrink, [0, 1], [380, 150]), transform: `translateX(${-50 * (1 - shrink)}%) scale(${scale})`, transformOrigin: "top left", textAlign: shrink < 0.5 ? "center" : "left", color: c.ink, fontFamily: FONT, opacity: p }}>
      <div style={{ fontSize: 56, fontWeight: 700, opacity: 0.75 }}>{c.title} · {c.myaLabel}</div>
      <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.05, whiteSpace: "nowrap" }}>{c.name}</div>
    </div>
  );
};

// Con vật chính, phóng to rất chậm suốt chương để cảnh không đứng yên.
const Animals: React.FC<{ ch: number }> = ({ ch }) => {
  const c = CHAPTERS[ch];
  const t = useT();
  const s0 = chStart(ch);
  const s1 = ch + 1 < CHAPTERS.length ? chStart(ch + 1) : s0 + 60;
  const zoom = interpolate(t, [s0, s1], [1, 1.1], clamp);
  const starts = c.animals.map((a) => (a.from ? at(ch, a.from) : s0 + 4.5)); // sau khi tên chương thu về góc
  const idx = starts.reduce((acc, s, i) => (t >= s ? i : acc), 0);
  return (
    <>
      {c.animals.map((a, i) => {
        const o = interpolate(t, [starts[i], starts[i] + 0.8], [0, 1], clamp) * (i === idx ? 1 : interpolate(t, [starts[idx], starts[idx] + 0.8], [1, 0], clamp));
        return (
          <div key={i} style={{ position: "absolute", right: 140, bottom: H - (a.bottom ?? 860), opacity: o, transform: `scale(${zoom})`, transformOrigin: "bottom right", display: "flex", alignItems: "flex-end", gap: 40 }}>
            {a.scaleRef ? <Human width={36} color={c.ink} /> : null}
            <a.C width={a.width} color={c.ink} />
          </div>
        );
      })}
    </>
  );
};

// Dữ kiện mới nhất của chương, chữ to bên trái.
const Fact: React.FC<{ ch: number }> = ({ ch }) => {
  const t = useT();
  const c = CHAPTERS[ch];
  const times = c.facts.map(([k]) => at(ch, k));
  let i = -1;
  times.forEach((s, k) => { if (t >= s) i = k; });
  const p = useIn(i >= 0 ? times[i] : 1e9);
  if (i < 0) return null;
  return (
    <div style={{ position: "absolute", left: 120, top: ch === 0 ? 650 : 360, maxWidth: 820, color: "white", background: ch === 0 ? "transparent" : "rgba(0,0,0,0.35)", padding: "18px 28px", borderRadius: 14, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.15, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      {c.facts[i][1]}
    </div>
  );
};

// Kết phim: các loài lần lượt hiện lại theo thứ tự thời gian.
const Parade: React.FC = () => {
  const s0 = chStart(CHAPTERS.length - 1);
  const list: React.FC<{ width: number; color: string }>[] = [Anomalocaris, Tiktaalik, Meganeura, Dimetrodon, Sauropod, Archaeopteryx, Theropod, Megalodon, Pigeon, Paraceratherium, Elephant, Mammoth];
  return (
    <>
      {list.map((C, k) => (
        <ParadeItem key={k} at={s0 + 2 + k * 2.2} x={120 + (k % 6) * 290} y={k < 6 ? 260 : 560} C={C} />
      ))}
    </>
  );
};
const ParadeItem: React.FC<{ at: number; x: number; y: number; C: React.FC<{ width: number; color: string }> }> = ({ at: a, x, y, C }) => {
  const p = useIn(a);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 240, height: 220, display: "flex", alignItems: "flex-end", justifyContent: "center", opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
      <C width={220} color="#E9E2C9" />
    </div>
  );
};

export const HanhTrinh: React.FC = () => {
  const t = useT();
  const ch = currentCh(t);
  const c = CHAPTERS[ch];
  return (
    <AbsoluteFill style={{ background: c.sky }}>
      <div style={{ position: "absolute", left: 0, top: 860, width: W, height: H - 860, background: `repeating-linear-gradient(180deg, ${c.ground} 0 22px, rgba(0,0,0,0.18) 22px 26px)` }} />
      {ch === 0 ? <TimeMachine /> : null}
      {ch === CHAPTERS.length - 1 ? <Parade /> : null}
      <Animals ch={ch} />
      <Timeline ch={ch} />
      <ChapterTitle ch={ch} />
      <Fact ch={ch} />
      <Captions items={CAPS} />
      <Audio src={staticFile("hanh-trinh-giong-doc.mp3")} />
      <Audio src={staticFile("hanh-trinh-nhac-nen.mp3")} volume={0.2} />
    </AbsoluteFill>
  );
};
