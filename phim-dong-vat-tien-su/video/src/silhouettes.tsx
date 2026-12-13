// Hình bóng đơn giản, vẽ tay bằng SVG. Mỗi hình nhận chiều rộng (px) và màu.
type P = { width: number; color: string };

const svg = (vb: string, w: number, ratio: number, children: React.ReactNode) => (
  <svg viewBox={vb} width={w} height={w * ratio} style={{ display: "block", overflow: "visible" }}>
    {children}
  </svg>
);

export const Pyramid: React.FC<P> = ({ width, color }) =>
  svg("0 0 200 120", width, 0.6, <polygon points="0,120 100,0 200,120" fill={color} />);

// Voi ma mút: lưng gù, ngà cong.
export const Mammoth: React.FC<P> = ({ width, color }) =>
  svg("0 0 220 180", width, 180 / 220, (
    <g fill={color}>
      <ellipse cx="95" cy="80" rx="75" ry="52" />
      <ellipse cx="80" cy="42" rx="40" ry="25" />
      <circle cx="170" cy="58" r="32" />
      <path d="M190 70 Q210 110 196 160 L186 160 Q196 115 178 80 Z" />
      <rect x="35" y="110" width="22" height="70" rx="6" />
      <rect x="70" y="115" width="22" height="65" rx="6" />
      <rect x="115" y="115" width="22" height="65" rx="6" />
      <rect x="145" y="108" width="22" height="72" rx="6" />
      <path d="M175 85 Q150 140 120 128" stroke="#F4EEDD" strokeWidth="6" fill="none" strokeLinecap="round" />
    </g>
  ));

export const Elephant: React.FC<P> = ({ width, color }) =>
  svg("0 0 220 170", width, 170 / 220, (
    <g fill={color}>
      <ellipse cx="95" cy="75" rx="78" ry="50" />
      <circle cx="172" cy="60" r="28" />
      <ellipse cx="160" cy="62" rx="18" ry="30" />
      <path d="M192 68 Q208 105 200 150 L190 150 Q196 110 180 80 Z" />
      <rect x="30" y="100" width="24" height="70" rx="6" />
      <rect x="65" y="105" width="24" height="65" rx="6" />
      <rect x="110" y="105" width="24" height="65" rx="6" />
      <rect x="145" y="100" width="24" height="70" rx="6" />
    </g>
  ));

export const Human: React.FC<P> = ({ width, color }) =>
  svg("0 0 40 170", width, 170 / 40, (
    <g fill={color}>
      <circle cx="20" cy="12" r="11" />
      <rect x="9" y="26" width="22" height="64" rx="8" />
      <rect x="10" y="85" width="9" height="85" rx="4" />
      <rect x="21" y="85" width="9" height="85" rx="4" />
    </g>
  ));

// Nhìn từ trên xuống, sải cánh = chiều rộng.
export const Meganeura: React.FC<P> = ({ width, color }) =>
  svg("0 0 200 120", width, 0.6, (
    <g fill={color}>
      <ellipse cx="62" cy="38" rx="60" ry="11" transform="rotate(-6 62 38)" opacity="0.85" />
      <ellipse cx="138" cy="38" rx="60" ry="11" transform="rotate(6 138 38)" opacity="0.85" />
      <ellipse cx="64" cy="58" rx="56" ry="10" transform="rotate(8 64 58)" opacity="0.85" />
      <ellipse cx="136" cy="58" rx="56" ry="10" transform="rotate(-8 136 58)" opacity="0.85" />
      <rect x="96" y="20" width="8" height="100" rx="4" />
      <circle cx="100" cy="20" r="8" />
    </g>
  ));

export const Pigeon: React.FC<P> = ({ width, color }) =>
  svg("0 0 200 120", width, 0.6, (
    <g fill={color}>
      <path d="M100 40 Q60 30 0 55 Q55 60 92 72 Z" />
      <path d="M100 40 Q140 30 200 55 Q145 60 108 72 Z" />
      <ellipse cx="100" cy="60" rx="12" ry="30" />
      <circle cx="100" cy="28" r="9" />
      <path d="M90 85 L100 118 L110 85 Z" />
    </g>
  ));

export const Theropod: React.FC<P> = ({ width, color }) =>
  svg("0 0 260 170", width, 170 / 260, (
    <g fill={color}>
      <path d="M0 70 Q70 50 120 55 Q170 40 205 30 L250 28 Q258 40 240 48 L210 52 Q190 75 160 90 Q110 100 70 85 Q30 80 0 70 Z" />
      <path d="M120 85 L110 165 L125 165 L135 92 Z" />
      <path d="M150 85 L150 165 L165 165 L163 88 Z" />
      <path d="M190 60 L200 80 L194 82 Z" />
    </g>
  ));

export const Chicken: React.FC<P> = ({ width, color }) =>
  svg("0 0 200 170", width, 170 / 200, (
    <g fill={color}>
      <ellipse cx="95" cy="80" rx="62" ry="45" />
      <path d="M40 70 Q5 30 20 10 Q45 40 55 55 Z" />
      <circle cx="150" cy="45" r="22" />
      <path d="M140 22 Q150 5 158 22 Q166 8 168 28 Z" fill="#C0392B" />
      <path d="M170 45 L190 52 L170 57 Z" fill="#E0A030" />
      <path d="M80 120 L78 165 L88 165 L90 122 Z" />
      <path d="M110 120 L112 165 L122 165 L118 122 Z" />
    </g>
  ));

// Đỉnh vai ở y=100 trong viewBox cao 250: chiều cao vai = 60% chiều cao hình.
export const PARA_SHOULDER = 150 / 250;
export const Paraceratherium: React.FC<P> = ({ width, color }) =>
  svg("0 0 260 250", width, 250 / 260, (
    <g fill={color}>
      <ellipse cx="110" cy="140" rx="85" ry="40" />
      <path d="M170 125 Q200 70 210 30 L235 25 Q245 40 230 50 L222 52 Q212 95 190 150 Z" />
      <ellipse cx="235" cy="32" rx="22" ry="12" />
      <rect x="45" y="160" width="20" height="90" rx="6" />
      <rect x="80" y="165" width="20" height="85" rx="6" />
      <rect x="130" y="165" width="20" height="85" rx="6" />
      <rect x="160" y="160" width="20" height="90" rx="6" />
    </g>
  ));
