// Hình bóng cho phim 30 phút. Cùng kiểu với silhouettes.tsx: nhận chiều rộng (px) và màu.
type P = { width: number; color: string };

const svg = (vb: string, w: number, ratio: number, children: React.ReactNode) => (
  <svg viewBox={vb} width={w} height={w * ratio} style={{ display: "block", overflow: "visible" }}>
    {children}
  </svg>
);

// Nhìn từ trên xuống: thân dẹt, hai hàng vạt bơi, hai càng cong, mắt trên cuống.
export const Anomalocaris: React.FC<P> = ({ width, color }) =>
  svg("0 0 300 140", width, 140 / 300, (
    <g fill={color}>
      <ellipse cx="150" cy="70" rx="105" ry="26" />
      {Array.from({ length: 9 }, (_, k) => (
        <g key={k}>
          <ellipse cx={75 + k * 18} cy="40" rx="12" ry="16" opacity="0.8" />
          <ellipse cx={75 + k * 18} cy="100" rx="12" ry="16" opacity="0.8" />
        </g>
      ))}
      <path d="M50 60 Q10 50 15 20 Q22 45 52 54 Z" />
      <path d="M50 80 Q10 90 15 120 Q22 95 52 86 Z" />
      <circle cx="58" cy="38" r="9" />
      <circle cx="58" cy="102" r="9" />
      <path d="M250 70 L295 45 L285 70 L295 95 Z" />
    </g>
  ));

// Cá có cổ: đầu dẹt, vây ngực như chân chống.
export const Tiktaalik: React.FC<P> = ({ width, color }) =>
  svg("0 0 300 100", width, 100 / 300, (
    <g fill={color}>
      <path d="M8 52 Q40 30 110 34 Q200 38 260 48 L298 30 L290 55 L298 80 L258 62 Q200 72 110 72 Q40 76 8 58 Z" />
      <path d="M95 68 Q90 90 70 98 L95 98 Q110 85 112 70 Z" />
      <path d="M170 68 Q170 88 155 96 L178 96 Q188 84 186 68 Z" />
      <circle cx="40" cy="40" r="5" fill="#F4EEDD" />
    </g>
  ));

// Cuốn chiếu khổng lồ, nhìn từ trên xuống: nhiều đốt, hai hàng chân.
export const Arthropleura: React.FC<P> = ({ width, color }) =>
  svg("0 0 420 110", width, 110 / 420, (
    <g fill={color}>
      {Array.from({ length: 18 }, (_, k) => (
        <g key={k}>
          <rect x={20 + k * 21} y="30" width="19" height="50" rx="6" />
          <rect x={26 + k * 21} y="18" width="4" height="14" />
          <rect x={26 + k * 21} y="78" width="4" height="14" />
        </g>
      ))}
      <ellipse cx="14" cy="55" rx="16" ry="20" />
      <path d="M2 45 L-20 30 M2 65 L-20 80" stroke={color} strokeWidth="3" />
    </g>
  ));

// Cánh buồm trên lưng, chân bò sát xòe ra.
export const Dimetrodon: React.FC<P> = ({ width, color }) =>
  svg("0 0 320 180", width, 180 / 320, (
    <g fill={color}>
      <path d="M90 110 Q150 -10 220 110 Z" opacity="0.85" />
      <path d="M20 120 Q80 100 160 104 Q230 100 270 112 L310 108 Q316 122 296 126 L262 128 Q220 140 160 138 Q90 140 20 120 Z" />
      <path d="M0 118 Q30 112 40 120 Q20 128 0 118 Z" />
      <path d="M90 132 L70 170 L88 170 L104 134 Z" />
      <path d="M210 132 L196 170 L214 170 L224 132 Z" />
    </g>
  ));

// Khủng long cổ dài: thân to, cổ và đuôi dài, bốn chân như cột.
export const Sauropod: React.FC<P> = ({ width, color }) =>
  svg("0 0 420 260", width, 260 / 420, (
    <g fill={color}>
      <ellipse cx="190" cy="160" rx="100" ry="55" />
      <path d="M260 130 Q320 80 350 25 L372 18 Q392 22 386 34 L368 38 Q340 100 285 165 Z" />
      <path d="M95 150 Q40 160 0 200 Q50 185 100 180 Z" />
      <rect x="120" y="190" width="30" height="70" rx="8" />
      <rect x="160" y="195" width="30" height="65" rx="8" />
      <rect x="220" y="195" width="30" height="65" rx="8" />
      <rect x="255" y="185" width="30" height="75" rx="8" />
    </g>
  ));

// Chim cổ: cánh xòe, đuôi dài có xương, mõm có răng.
export const Archaeopteryx: React.FC<P> = ({ width, color }) =>
  svg("0 0 260 170", width, 170 / 260, (
    <g fill={color}>
      <path d="M110 90 Q60 20 0 10 Q50 50 70 100 Z" />
      <path d="M140 90 Q190 20 250 10 Q200 50 180 100 Z" />
      <ellipse cx="125" cy="100" rx="30" ry="22" />
      <circle cx="160" cy="80" r="14" />
      <path d="M170 78 L198 84 L172 90 Z" />
      <path d="M100 108 Q60 130 20 165 L40 168 Q70 140 105 118 Z" />
      <path d="M112 118 L108 150 M135 118 L140 150" stroke={color} strokeWidth="5" />
    </g>
  ));

// Thằn lằn biển: thân dài, bốn mái chèo, đuôi có vây hình lưỡi liềm.
export const Mosasaurus: React.FC<P> = ({ width, color }) =>
  svg("0 0 420 130", width, 130 / 420, (
    <g fill={color}>
      <path d="M0 60 Q20 40 70 45 Q180 30 300 55 Q350 62 380 60 L415 25 L405 65 L418 100 L378 72 Q300 82 180 85 Q70 88 0 70 Z" />
      <path d="M100 82 Q90 110 60 125 Q100 120 120 86 Z" />
      <path d="M250 78 Q245 105 225 118 Q260 112 268 80 Z" />
      <circle cx="35" cy="52" r="4" fill="#F4EEDD" />
    </g>
  ));

// Cá mập khổng lồ: vây lưng, vây ngực, đuôi lưỡi liềm.
export const Megalodon: React.FC<P> = ({ width, color }) =>
  svg("0 0 420 170", width, 170 / 420, (
    <g fill={color}>
      <path d="M0 90 Q40 50 150 55 Q260 55 340 80 L410 30 L392 90 L410 150 L340 100 Q260 125 150 125 Q40 125 0 90 Z" />
      <path d="M170 58 L215 5 L235 62 Z" />
      <path d="M130 118 L100 165 L165 122 Z" />
      <circle cx="45" cy="80" r="5" fill="#F4EEDD" />
    </g>
  ));

// Thiên thạch đang lao xuống, có vệt lửa phía sau.
export const Asteroid: React.FC<P> = ({ width, color }) =>
  svg("0 0 300 300", width, 1, (
    <g>
      <path d="M300 0 L120 150 L170 190 Z" fill="#F2A65A" opacity="0.7" />
      <path d="M260 0 L130 160 L150 175 Z" fill="#F7D08A" opacity="0.8" />
      <circle cx="110" cy="200" r="70" fill={color} />
      <circle cx="90" cy="185" r="14" fill="#00000033" />
      <circle cx="130" cy="225" r="10" fill="#00000033" />
    </g>
  ));

// Núi lửa phun trào.
export const Volcano: React.FC<P> = ({ width, color }) =>
  svg("0 0 300 220", width, 220 / 300, (
    <g>
      <path d="M0 220 L120 70 L180 70 L300 220 Z" fill={color} />
      <path d="M120 70 Q150 -10 180 70 Z" fill="#E26D5A" />
      <path d="M140 75 L130 140 L150 120 L160 160 L165 75 Z" fill="#F2A65A" />
      <circle cx="110" cy="20" r="22" fill="#00000044" />
      <circle cx="190" cy="10" r="28" fill="#00000044" />
    </g>
  ));
