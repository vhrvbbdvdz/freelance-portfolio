import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import captions from "./captions.json";
import {
  Chicken,
  Elephant,
  Human,
  Mammoth,
  Meganeura,
  PARA_SHOULDER,
  Paraceratherium,
  Pigeon,
  Pyramid,
  Theropod,
} from "./silhouettes";

export const FPS = 30;
export const DURATION = 105 * FPS;
const W = 1920;
const H = 1080;
const GROUND = 900; // mặt đất trong mỗi lớp
const FONT = "Inter, 'DejaVu Sans', sans-serif";

// Các lớp đá, từ trên xuống: 0 = gần nhất, 3 = xa nhất.
const LAYERS = [
  { era: "Khoảng 4.000 năm trước", sky: "#F3E3BE", ground: "#B88A55", ink: "#3B2414" },
  { era: "Sau khủng long", sky: "#DDA86E", ground: "#A8703F", ink: "#3B2414" },
  { era: "66 triệu năm trước", sky: "#8E5E3C", ground: "#6E4529", ink: "#F1E4C8" },
  { era: "300 triệu năm trước", sky: "#3E4B33", ground: "#2B2A1E", ink: "#E9E2C9" },
];
const OVERVIEW_LABELS = ["Kim tự tháp · voi ma mút", "Thú khổng lồ", "66 triệu năm", "300 triệu năm"];

// Máy quay: [giây, lớp đang xem (số thực), tỉ lệ]. OV = cả vách đá, đẩy lên trên chừa chỗ cho phụ đề.
const OV = 1.5;
const OV_SCALE = 0.19;
const OV_CENTER = 430; // tâm vách đá trên màn hình khi nhìn toàn cảnh
const CAM: [number, number, number][] = [
  [0, 0, 1], [13.0, 0, 1], [14.8, OV, OV_SCALE], [19.0, OV, OV_SCALE], [20.6, 3, 1],
  [43.6, 3, 1], [45.2, 2, 1], [62.6, 2, 1], [64.2, 1, 1], [76.6, 1, 1],
  [78.2, 0, 1], [85.8, 0, 1], [87.4, OV, OV_SCALE], [105, OV, OV_SCALE],
];
const camScaleAt = (t: number) =>
  2 ** interpolate(t, CAM.map((k) => k[0]), CAM.map((k) => Math.log2(k[2])), { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });

const useT = () => useCurrentFrame() / FPS;

// 0 → 1 mượt khi tới giây `at`.
const useIn = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at * fps, fps, config: { damping: 200 } });
};

const Label: React.FC<{ at: number; x: number; y: number; size?: number; color: string; children: React.ReactNode; out?: number }> = ({ at, x, y, size = 64, color, children, out }) => {
  const p = useIn(at);
  const t = useT();
  const o = out !== undefined ? interpolate(t, [out, out + 0.4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, color, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1, opacity: p * o, transform: `translateY(${(1 - p) * 30}px)` }}>
      {children}
    </div>
  );
};

// Hình bóng đứng trên mặt đất, mọc lên khi tới giây `at`.
const Stand: React.FC<{ at: number; x: number; bottom?: number; grow?: boolean; children: React.ReactNode }> = ({ at, x, bottom = GROUND, grow, children }) => {
  const p = useIn(at);
  return (
    <div style={{ position: "absolute", left: x, bottom: H - bottom, opacity: grow ? 1 : p, transform: grow ? `scaleY(${p})` : `translateY(${(1 - p) * 40}px)`, transformOrigin: "bottom" }}>
      {children}
    </div>
  );
};

const Layer: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const L = LAYERS[i];
  return (
    <div style={{ position: "absolute", left: 0, top: i * H, width: W, height: H, overflow: "hidden", background: L.sky }}>
      <div style={{ position: "absolute", left: 0, top: GROUND, width: W, height: H - GROUND, background: `repeating-linear-gradient(180deg, ${L.ground} 0 22px, rgba(0,0,0,0.18) 22px 26px)` }} />
      <div style={{ position: "absolute", left: 120, top: 100, color: L.ink, fontFamily: FONT, fontWeight: 900, fontSize: 72, opacity: 0.9 }}>{L.era}</div>
      {children}
    </div>
  );
};

const PX_PER_M = 100; // tỉ lệ thật ở lớp thú khổng lồ

const World: React.FC = () => {
  const t = useT();
  const morph = interpolate(t, [48.6, 49.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const paraH = (4.8 * PX_PER_M) / PARA_SHOULDER;
  const ink = (i: number) => LAYERS[i].ink;
  return (
    <>
      <Layer i={0}>
        <Stand at={0} x={260}><Pyramid width={720} color={ink(0)} /></Stand>
        <Stand at={0.8} x={1180}><Mammoth width={520} color={ink(0)} /></Stand>
        <Label at={6.2} x={1180} y={380} size={48} color={ink(0)}>Đảo Wrangel, gần Bắc Cực</Label>
        <Label at={82.6} x={420} y={330} size={56} color={ink(0)}>Đã xây xong ✓</Label>
      </Layer>
      <Layer i={1}>
        <Stand at={66.0} x={260}><Human width={40} color={ink(1)} /></Stand>
        <Stand at={66.3} x={360}><Elephant width={420} color={ink(1)} /></Stand>
        <Stand at={68.5} x={980} grow><Paraceratherium width={paraH * (260 / 250)} color={ink(1)} /></Stand>
        <MeasureBar at={71.2} x={930} bottom={GROUND} height={4.8 * PX_PER_M} color={ink(1)} label="Vai ≈ 4,8 m" />
        <Label at={72.8} x={120} y={220} size={64} color={ink(1)}>15–20 tấn</Label>
      </Layer>
      <Layer i={2}>
        <div style={{ position: "absolute", left: 510, bottom: H - GROUND, opacity: useIn(45.2) * (1 - morph) }}>
          <Theropod width={900} color={ink(2)} />
        </div>
        <div style={{ position: "absolute", left: 760, bottom: H - GROUND, opacity: morph, transform: `scale(${0.6 + 0.4 * morph})`, transformOrigin: "bottom" }}>
          <Chicken width={420} color={ink(2)} />
        </div>
        <Label at={50.6} x={120} y={220} size={88} color={ink(2)} out={53.4}>Chim = khủng long</Label>
        <Label at={53.6} x={120} y={220} size={56} color={ink(2)}>Hóa thạch có lông vũ · Trung Quốc</Label>
      </Layer>
      <Layer i={3}>
        {[180, 420, 1500, 1720].map((x, k) => (
          <div key={x} style={{ position: "absolute", left: x, top: 260 + k * 40, width: 26, height: GROUND - 260 - k * 40, background: "#2F3A26", borderRadius: 12 }} />
        ))}
        <Label at={22.4} x={120} y={200} size={52} color={ink(3)} out={25.8}>Chưa có khủng long</Label>
        <Floating at={26.3} x={300} y={330}><Meganeura width={620} color={ink(3)} /></Floating>
        <Floating at={28.2} x={1000} y={330}><Pigeon width={620} color="#B9C6CF" /></Floating>
        <Label at={28.2} x={470} y={720} size={56} color={ink(3)}>Sải cánh ≈ 70 cm</Label>
        <Label at={32.6} x={120} y={200} size={52} color={ink(3)}>Giả thuyết: nhiều ô-xy hơn</Label>
        <Stamp />
      </Layer>
    </>
  );
};

const Floating: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at, x, y, children }) => {
  const p = useIn(at);
  return <div style={{ position: "absolute", left: x, top: y, opacity: p, transform: `translateX(${(1 - p) * -80}px)` }}>{children}</div>;
};

const Stamp: React.FC = () => {
  const p = useIn(40.8);
  return (
    <div style={{ position: "absolute", left: 1260, top: 170, opacity: p, transform: `rotate(-8deg) scale(${2 - p})`, border: "8px solid #E26D5A", color: "#E26D5A", padding: "8px 24px", fontFamily: FONT, fontWeight: 900, fontSize: 60 }}>
      CÒN TRANH CÃI
    </div>
  );
};

const MeasureBar: React.FC<{ at: number; x: number; bottom: number; height: number; color: string; label: string }> = ({ at, x, bottom, height, color, label }) => {
  const p = useIn(at);
  return (
    <>
      <div style={{ position: "absolute", left: x, top: bottom - height * p, width: 8, height: height * p, background: color }} />
      <div style={{ position: "absolute", left: x - 30, top: bottom - height, width: 68, height: 8, background: color, opacity: p }} />
      <div style={{ position: "absolute", left: x - 330, top: bottom - height - 20, width: 300, textAlign: "right", color, fontFamily: FONT, fontWeight: 800, fontSize: 52, opacity: p }}>{label}</div>
    </>
  );
};

const Camera: React.FC = () => {
  const t = useT();
  const opt = { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" as const };
  const layer = interpolate(t, CAM.map((k) => k[0]), CAM.map((k) => k[1]), opt);
  const scale = camScaleAt(t);
  const cy = layer * H + H / 2;
  const sy = interpolate(scale, [OV_SCALE, 1], [OV_CENTER, H / 2]);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H * 4, transformOrigin: "0 0", transform: `translate(${W / 2}px, ${sy}px) scale(${scale}) translate(${-W / 2}px, ${-cy}px)` }}>
      <World />
    </div>
  );
};

// Nhãn cạnh vách đá khi máy quay lùi ra xa; số 1-2-3 khi tóm tắt.
const Overview: React.FC = () => {
  const t = useT();
  const o = interpolate(camScaleAt(t), [OV_SCALE, 0.35], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const band = H * OV_SCALE;
  const top = OV_CENTER - 2 * band;
  const right = W / 2 + (W * OV_SCALE) / 2;
  const recap: [number, number][] = [[3, 87.3], [2, 90.0], [0, 92.6]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {OVERVIEW_LABELS.map((s, i) => (
        <div key={s} style={{ position: "absolute", left: right + 40, top: top + i * band + band / 2 - 30, color: "#F4EEDD", fontFamily: FONT, fontWeight: 800, fontSize: 52, textShadow: "0 3px 12px rgba(0,0,0,0.6)" }}>{s}</div>
      ))}
      <Label at={13.4} x={120} y={420} size={110} color="#F4EEDD" out={18.6}>3 sự thật</Label>
      {recap.map(([i, at], n) => (
        <Circle key={i} at={at} n={n + 1} x={W - right - 160} y={top + i * band + band / 2} />
      ))}
      <Subscribe />
    </AbsoluteFill>
  );
};

const Circle: React.FC<{ at: number; n: number; x: number; y: number }> = ({ at, n, x, y }) => {
  const p = useIn(at);
  return (
    <div style={{ position: "absolute", left: x, top: y - 60, width: 120, height: 120, borderRadius: 60, background: "#E26D5A", color: "white", fontFamily: FONT, fontWeight: 900, fontSize: 72, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>{n}</div>
  );
};

const Subscribe: React.FC = () => {
  const p = useIn(98.0);
  return (
    <div style={{ position: "absolute", left: 120, top: 420, padding: "24px 48px", borderRadius: 16, background: "#C0392B", color: "white", fontFamily: FONT, fontWeight: 900, fontSize: 72, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>ĐĂNG KÝ</div>
  );
};

export type Cap = { text: string; startMs: number; endMs: number };
export const Captions: React.FC<{ items: Cap[] }> = ({ items }) => {
  const ms = useT() * 1000;
  const c = items.find((x) => ms >= x.startMs && ms < x.endMs + 300);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 60, textAlign: "center" }}>
      <span style={{ background: "rgba(20,14,8,0.78)", color: "white", fontFamily: FONT, fontWeight: 700, fontSize: 58, lineHeight: 1.35, padding: "6px 20px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{c.text}</span>
    </div>
  );
};

export const CayThuocDa: React.FC = () => (
  <AbsoluteFill style={{ background: "#241A12" }}>
    <Camera />
    <Overview />
    <Captions items={captions} />
    <Audio src={staticFile("giong-doc.mp3")} />
    {/* Nhạc nền tự tạo bằng scripts/tao-nhac-nen.py; để nhỏ để không át giọng đọc. */}
    <Audio src={staticFile("nhac-nen.mp3")} volume={0.22} />
  </AbsoluteFill>
);
