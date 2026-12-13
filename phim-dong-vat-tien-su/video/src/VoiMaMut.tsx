import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import caps from "./captions-wrangel.json";
import { Captions, FPS } from "./CayThuocDa";
import { Human, Mammoth, Pyramid } from "./silhouettes";

export const WRANGEL_DURATION = 80 * FPS;
const FONT = "Inter, 'DejaVu Sans', sans-serif";
const SEA = "#1C2B3A";
const LAND = "#E9E2D0";
const INK = "#3B2414";
const ACCENT = "#E26D5A";

// Giây bắt đầu của câu thứ i (đếm từ 1) trong giọng đọc: hình luôn khớp lời.
const s = (i: number) => caps[i - 1].startMs / 1000;

const useT = () => useCurrentFrame() / FPS;
const useIn = (at: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at * fps, fps, config: { damping: 200 } });
};
const ramp = (t: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Vị trí đặt voi trên đảo: lưới cố định trong hình elip của đảo.
const ISLAND = { cx: 1000, cy: 470, rx: 360, ry: 170 };
const SPOTS = (() => {
  const out: [number, number][] = [];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 13; c++) {
      const x = ISLAND.cx - 300 + c * 50 + (r % 2) * 25;
      const y = ISLAND.cy - 110 + r * 34;
      if (((x - ISLAND.cx) / (ISLAND.rx - 40)) ** 2 + ((y - ISLAND.cy) / (ISLAND.ry - 30)) ** 2 < 1) out.push([x, y]);
    }
  // Xếp từ giữa ra ngoài để 8 con đầu đứng giữa đảo.
  return out.sort((a, b) => Math.hypot(a[0] - ISLAND.cx, a[1] - ISLAND.cy) - Math.hypot(b[0] - ISLAND.cx, b[1] - ISLAND.cy));
})();

// Số voi trên đảo theo thời gian (khớp lời đọc).
const herd = (t: number) => {
  if (t < s(5)) return 8;
  if (t < s(9)) return ramp(t, s(5), s(5) + 1.2, 8, 0); // "cả đàn biến mất" rồi kể lại từ đầu
  if (t < s(16)) return 8;
  if (t < s(21)) return ramp(t, s(16), s(16) + 3, 8, 300);
  return ramp(t, s(21), s(21) + 2.5, 300, 0);
};
// Bờ biển gồ ghề: elip cộng vài sóng sin cố định (không ngẫu nhiên, lần nào cũng giống nhau).
const COAST = (() => {
  const pts = Array.from({ length: 72 }, (_, k) => {
    const a = (k / 72) * 2 * Math.PI;
    const r = 1 + 0.07 * Math.sin(3 * a) + 0.05 * Math.sin(7 * a + 1) + 0.035 * Math.sin(13 * a + 2) + 0.02 * Math.sin(23 * a);
    return `${(ISLAND.cx + (ISLAND.rx + 20) * r * Math.cos(a)).toFixed(1)},${(ISLAND.cy + (ISLAND.ry + 20) * r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join(" L")} Z`;
})();
const MAX_ICONS = 60; // 300 con vẽ thành tối đa 60 hình

const Island: React.FC = () => {
  const t = useT();
  // Lục địa và dải đất chỉ hiện khi kể chuyện nước dâng; dải đất chìm dần.
  const land = ramp(t, s(7), s(7) + 0.6);
  const bridge = land * (1 - ramp(t, s(7) + 1.5, s(7) + 3.5));
  const ice = ramp(t, s(25), s(25) + 2, 0, 0.75);
  const n = herd(t);
  const icons = Math.round(n <= 8 ? n : 8 + ((n - 8) / 292) * (MAX_ICONS - 8));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* Lục địa ở dưới bên trái, nối với đảo bằng dải đất. */}
        <path d="M0 760 Q300 700 560 780 Q760 840 900 1080 L0 1080 Z" fill={LAND} opacity={0.9 * land} />
        <path d="M620 790 Q720 690 760 600 L840 610 Q800 720 720 820 Z" fill={LAND} opacity={0.9 * bridge} />
        <path d={COAST} fill={LAND} />
        <path d={COAST} fill="white" opacity={ice} />
      </svg>
      {SPOTS.slice(0, MAX_ICONS).map(([x, y], k) => (
        <div key={k} style={{ position: "absolute", left: x - 22, top: y - 34, opacity: k < icons ? 1 : 0 }}>
          <Mammoth width={44} color={INK} />
        </div>
      ))}
    </>
  );
};

// Voi trên lục địa: có mặt khi kể về đảo bị tách, rồi biến mất dần.
const Mainland: React.FC = () => {
  const t = useT();
  const show = ramp(t, s(7), s(7) + 0.6) * (1 - ramp(t, s(10), s(10) + 2));
  return (
    <>
      {[120, 230, 340, 450].map((x, k) => (
        <div key={x} style={{ position: "absolute", left: x, top: 820 + (k % 2) * 30, opacity: show }}>
          <Mammoth width={70} color={INK} />
        </div>
      ))}
    </>
  );
};

const Text: React.FC<{ at: number; until?: number; x: number; y: number; size?: number; color?: string; children: React.ReactNode }> = ({ at, until, x, y, size = 56, color = "white", children }) => {
  const p = useIn(at);
  const t = useT();
  const o = until ? 1 - ramp(t, until, until + 0.4) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, color, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.15, opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, textShadow: "0 3px 14px rgba(0,0,0,0.5)" }}>
      {children}
    </div>
  );
};

const Counter: React.FC = () => {
  const t = useT();
  const n = Math.round(herd(t));
  // Ẩn khi đang xem bản đồ lục địa và khi thanh thời gian chiếm phía trên.
  const hidden = ramp(t, s(7), s(7) + 0.4) * (1 - ramp(t, s(9), s(9) + 0.4)) + ramp(t, s(12), s(12) + 0.4) * (1 - ramp(t, s(14), s(14) + 0.4));
  const o = (1 - hidden) * (1 - ramp(t, s(26), s(26) + 0.5));
  return (
    <div style={{ position: "absolute", right: 120, top: 90, textAlign: "right", color: "white", fontFamily: FONT, opacity: o }}>
      <div style={{ fontSize: 160, fontWeight: 900, lineHeight: 1, color: n === 0 ? ACCENT : "white" }}>{n}</div>
      <div style={{ fontSize: 44, fontWeight: 700 }}>con voi ma mút</div>
    </div>
  );
};

// Thanh thời gian: 10.000 → 4.000 năm trước, kim tự tháp ở mốc khoảng 4.500.
const Timeline: React.FC = () => {
  const t = useT();
  const p = useIn(s(12));
  const o = p * (1 - ramp(t, s(14), s(14) + 0.5));
  const x0 = 160;
  const x1 = 1760;
  const at = (yearsAgo: number) => x0 + ((10000 - yearsAgo) / 6000) * (x1 - x0);
  const pyr = useIn(s(13));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, opacity: o }}>
      <div style={{ position: "absolute", left: x0, top: 120, width: (x1 - x0) * p, height: 8, background: "white" }} />
      {[10000, 4000].map((y) => (
        <div key={y} style={{ position: "absolute", left: at(y) - 150, width: 300, top: 140, textAlign: "center", color: "white", fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>
          {y.toLocaleString("de-DE")} năm trước
        </div>
      ))}
      <div style={{ position: "absolute", left: at(4500) - 50, top: 112 - 60 * pyr, opacity: pyr }}>
        <Pyramid width={100} color={ACCENT} />
      </div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const p = useIn(s(28));
  return (
    <div style={{ position: "absolute", left: 120, top: 120, padding: 32, borderRadius: 20, background: "#F3E3BE", opacity: p, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: "top left", display: "flex", gap: 24, alignItems: "flex-end" }}>
      <Pyramid width={200} color={INK} />
      <Mammoth width={150} color={INK} />
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, color: INK, marginLeft: 12 }}>Xem video trước ▶</div>
    </div>
  );
};

const HumanArrives: React.FC = () => {
  const t = useT();
  const x = ramp(t, s(22) + 1.5, s(22) + 3.5, 520, 700);
  const o = ramp(t, s(22) + 1.5, s(22) + 2) * (1 - ramp(t, s(24), s(24) + 0.5));
  return (
    <div style={{ position: "absolute", left: x, top: 400, opacity: o }}>
      <Human width={30} color={ACCENT} />
    </div>
  );
};

export const VoiMaMut: React.FC = () => (
  <AbsoluteFill style={{ background: SEA }}>
    <Island />
    <Mainland />
    <Counter />
    <Timeline />
    <HumanArrives />
    <Text at={s(3)} until={s(5)} x={120} y={160} size={84}>+6.000 năm</Text>
    <Text at={s(6)} until={s(7)} x={120} y={160} size={160} color={ACCENT}>?</Text>
    <Text at={s(7)} until={s(8)} x={120} y={160}>Nước biển dâng</Text>
    <Text at={s(8)} until={s(12)} x={1150} y={660}>Đảo Wrangel</Text>
    <Text at={s(14)} until={s(16)} x={120} y={160}>Nghiên cứu gen · 2024</Text>
    <Text at={s(16)} until={s(18)} x={120} y={160}>≈ 20 thế hệ · 600 năm</Text>
    <Text at={s(18)} until={s(20)} x={120} y={160}>Cận huyết</Text>
    <Text at={s(19)} until={s(20)} x={120} y={230} color={ACCENT}>Không phải lý do chính</Text>
    <Text at={s(22)} until={s(23)} x={120} y={160}>Con người đến sau</Text>
    <Text at={s(23)} until={s(24)} x={120} y={160}>Dịch bệnh? Mùa đông khắc nghiệt?</Text>
    <Text at={s(24)} until={s(26)} x={120} y={160}>300 năm cuối: không có mẫu gen</Text>
    <EndCard />
    <Captions items={caps} />
    <Audio src={staticFile("wrangel-giong-doc.mp3")} />
    <Audio src={staticFile("wrangel-nhac-nen.mp3")} volume={0.22} />
  </AbsoluteFill>
);
