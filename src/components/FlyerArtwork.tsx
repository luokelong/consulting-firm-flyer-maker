import React from 'react';
import type { HeroSceneId, LogoStyleId, ServiceIconId } from '../types/print';

export interface ScenePalette {
  skyBg: string;
  skyBand: string;
  buildingLight: string;
  buildingMid: string;
  buildingDark: string;
  windowLight: string;
  foliage: string;
  suitPrimary: string;
  suitSecondary: string;
  shirt: string;
  tieAccent: string;
  skinLight: string;
  skinMid: string;
  hairDark: string;
  hairSilver: string;
  accentBright: string;
  accentSoft: string;
  lineStroke: string;
  isMonochrome: boolean;
}

export function LogoMark({
  style,
  x,
  y,
  size,
  color,
  accentColor,
}: {
  style: LogoStyleId;
  x: number;
  y: number;
  size: number;
  color: string;
  accentColor: string;
}) {
  const s = size / 32;
  const tx = `translate(${x}, ${y}) scale(${s})`;

  if (style === 'crest') {
    return (
      <g transform={tx}>
        <polygon
          points="16,2 28,9 28,23 16,30 4,23 4,9"
          fill="none"
          stroke={color}
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
        <polygon points="16,8 23,12 23,20 16,24 9,20 9,12" fill={accentColor} />
        <polygon points="16,12 20,16 16,20 12,16" fill={color} />
      </g>
    );
  }

  if (style === 'bars') {
    return (
      <g transform={tx}>
        <rect x={3} y={18} width={6} height={11} rx={1.5} fill={color} />
        <rect x={13} y={11} width={6} height={18} rx={1.5} fill={color} />
        <rect x={23} y={4} width={6} height={25} rx={1.5} fill={accentColor} />
        <line
          x1={2}
          y1={30.5}
          x2={30}
          y2={30.5}
          stroke={color}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (style === 'diamond') {
    return (
      <g transform={tx}>
        <polygon
          points="16,2 30,16 16,30 2,16"
          fill="none"
          stroke={color}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <polygon points="16,7 25,16 16,25 7,16" fill={accentColor} />
        <circle cx={16} cy={16} r={3.2} fill={color} />
      </g>
    );
  }

  // Default: 'burst' — 8-spoke radiating corporate mark inspired by reference layout
  const angles = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <g transform={tx}>
      {angles.map((deg, idx) => (
        <g key={deg} transform={`rotate(${deg} 16 16)`}>
          <polygon
            points="14.2,2.5 17.8,2.5 16.9,12.2 15.1,12.2"
            fill={idx % 2 === 0 ? color : accentColor}
          />
        </g>
      ))}
    </g>
  );
}

export function ServiceIcon({
  icon,
  x,
  y,
  size,
  strokeColor,
}: {
  icon: ServiceIconId;
  x: number;
  y: number;
  size: number;
  strokeColor: string;
}) {
  const s = size / 24;
  const tx = `translate(${x}, ${y}) scale(${s})`;

  switch (icon) {
    case 'strategy':
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9.2 15.6C7.8 14.5 7 12.9 7 11a5 5 0 1 1 10 0c0 1.9-.8 3.5-2.2 4.6-.5.4-.8 1-.8 1.6v.8H10v-.8c0-.6-.3-1.2-.8-1.6Z" />
          <line x1={10} y1={20.5} x2={14} y2={20.5} />
          <path d="M12 14v-3.5" />
          <path d="M10.4 10.5 12 9l1.6 1.5" />
          <line x1={12} y1={2.5} x2={12} y2={3.8} />
          <line x1={4.2} y1={6.5} x2={5.4} y2={7.2} />
          <line x1={19.8} y1={6.5} x2={18.6} y2={7.2} />
        </g>
      );

    case 'finance':
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x={3.5} y={4.5} width={17} height={15} rx={2.2} />
          <line x1={7.5} y1={16} x2={7.5} y2={13} />
          <line x1={11.5} y1={16} x2={11.5} y2={11} />
          <line x1={15.5} y1={16} x2={15.5} y2={9.2} />
          <polyline points="6.8,10.8 10.5,8.4 13.4,9.6 17.2,6.8" />
          <polyline points="15.2,6.8 17.2,6.8 17.2,8.8" />
        </g>
      );

    case 'talent':
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx={12} cy={12} r={7.2} />
          <line x1={12} y1={2.8} x2={12} y2={4.8} />
          <line x1={12} y1={19.2} x2={12} y2={21.2} />
          <line x1={2.8} y1={12} x2={4.8} y2={12} />
          <line x1={19.2} y1={12} x2={21.2} y2={12} />
          <circle cx={12} cy={9.8} r={2.2} />
          <path d="M8.5 16.2c.7-1.9 2.1-2.8 3.5-2.8s2.8.9 3.5 2.8" />
        </g>
      );

    case 'research':
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11.5 4.2a7.5 7.5 0 1 0 7.3 9.2" />
          <path d="M11.5 4.2V11.5H18.8A7.3 7.3 0 0 0 11.5 4.2Z" />
          <circle cx={16.5} cy={16.5} r={2.8} />
          <line x1={18.6} y1={18.6} x2={20.8} y2={20.8} />
        </g>
      );

    case 'operations':
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx={12} cy={12} r={3.2} />
          <circle cx={12} cy={12} r={7} />
          <line x1={12} y1={3} x2={12} y2={5} />
          <line x1={12} y1={19} x2={12} y2={21} />
          <line x1={3} y1={12} x2={5} y2={12} />
          <line x1={19} y1={12} x2={21} y2={12} />
          <line x1={5.6} y1={5.6} x2={7} y2={7} />
          <line x1={17} y1={17} x2={18.4} y2={18.4} />
          <line x1={18.4} y1={5.6} x2={17} y2={7} />
          <line x1={7} y1={17} x2={5.6} y2={18.4} />
        </g>
      );

    case 'advisory':
    default:
      return (
        <g
          transform={tx}
          fill="none"
          stroke={strokeColor}
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3.2 19 6v5.4c0 4.6-2.9 7.8-7 9.4-4.1-1.6-7-4.8-7-9.4V6l7-2.8Z" />
          <polyline points="8.8,12.4 11.2,14.8 15.6,9.8" />
        </g>
      );
  }
}

export function HighlightCheckIcon({
  cx,
  cy,
  radius,
  circleFill,
  checkStroke,
}: {
  cx: number;
  cy: number;
  radius: number;
  circleFill: string;
  checkStroke: string;
}) {
  const r = radius;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={circleFill} />
      <polyline
        points={`${cx - r * 0.44},${cy + r * 0.04} ${cx - r * 0.1},${cy + r * 0.36} ${cx + r * 0.46},${cy - r * 0.32}`}
        fill="none"
        stroke={checkStroke}
        strokeWidth={1.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function FooterContactIcon({
  kind,
  cx,
  cy,
  radius,
  badgeFill,
  iconColor,
}: {
  kind: 'phone' | 'pin' | 'globe' | 'mail';
  cx: number;
  cy: number;
  radius: number;
  badgeFill: string;
  iconColor: string;
}) {
  if (kind === 'phone') {
    const s = (radius * 1.15) / 24;
    return (
      <g>
        <circle cx={cx} cy={cy} r={radius} fill={badgeFill} />
        <g
          transform={`translate(${cx - 12 * s}, ${cy - 12 * s}) scale(${s})`}
          fill={iconColor}
        >
          <path d="M6.6 3.5c.6-.5 1.5-.4 2 .2l2.2 2.7c.4.5.4 1.3-.1 1.8l-1.3 1.3c1.1 2.1 2.8 3.8 4.9 4.9l1.3-1.3c.5-.5 1.3-.5 1.8-.1l2.7 2.2c.6.5.7 1.4.2 2l-1.2 1.4c-.7.8-1.9 1.1-2.9.8-3.6-1-7-3.4-9.5-6.6-2.4-3-3.9-6.3-4.3-9.3-.2-1 .2-2 1-2.7l1.2-1.3Z" />
        </g>
      </g>
    );
  }

  const s = (radius * 1.25) / 16;
  return (
    <g>
      <circle cx={cx} cy={cy} r={radius} fill={badgeFill} />
      <g
        transform={`translate(${cx - 8 * s}, ${cy - 8 * s}) scale(${s})`}
        fill="none"
        stroke={iconColor}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === 'pin' ? (
          <>
            <path d="M8 14s4.2-3.5 4.2-6.8a4.2 4.2 0 1 0-8.4 0C3.8 10.5 8 14 8 14Z" />
            <circle cx={8} cy={7.1} r={1.4} fill={iconColor} stroke="none" />
          </>
        ) : kind === 'globe' ? (
          <>
            <circle cx={8} cy={8} r={5.4} />
            <ellipse cx={8} cy={8} rx={2.5} ry={5.4} />
            <line x1={2.7} y1={8} x2={13.3} y2={8} />
          </>
        ) : (
          <>
            <rect x={2.6} y={4.4} width={10.8} height={7.2} rx={1.1} />
            <polyline points="3.1,5 8,8.7 12.9,5" />
          </>
        )}
      </g>
    </g>
  );
}

/**
 * Pure-vector business scene illustrations designed strictly inside the curved hero panel
 * coordinate box [0..W, 0..H] without requiring SVG <clipPath> or <filter>.
 */
export function HeroSceneArtwork({
  scene,
  x,
  y,
  width,
  height,
  palette,
}: {
  scene: HeroSceneId;
  x: number;
  y: number;
  width: number;
  height: number;
  palette: ScenePalette;
}) {
  // Base design coordinate system: 280 x 252
  const scaleX = width / 280;
  const scaleY = height / 252;
  const rTL = 26;
  const rBL = 34;

  // Rounded-left panel backdrop path in local 280x252 coordinates
  const panelPath = `M ${rTL},0 L 280,0 L 280,252 L ${rBL},252 Q 0,252 0,${252 - rBL} L 0,${rTL} Q 0,0 ${rTL},0 Z`;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scaleX}, ${scaleY})`}>
      {/* Curved Panel Base Backdrop */}
      <path d={panelPath} fill={palette.skyBg} />

      {/* Subtle Upper Horizon Band */}
      <path
        d={`M ${rTL},0 L 280,0 L 280,104 L 0,104 L 0,${rTL} Q 0,0 ${rTL},0 Z`}
        fill={palette.skyBand}
      />

      {scene === 'handshake' ? (
        <g>
          {/* Modern Glass Office Tower Backdrop (kept safely inside curved edges) */}
          <rect x={26} y={18} width={128} height={164} fill={palette.buildingLight} />
          <rect x={164} y={32} width={116} height={150} fill={palette.buildingMid} />
          {/* Crisp Glass Mullion Grid */}
          {[42, 62, 82, 102, 122, 142].map((gx) => (
            <line
              key={`vl-${gx}`}
              x1={gx}
              y1={18}
              x2={gx}
              y2={182}
              stroke={palette.windowLight}
              strokeWidth={1.2}
            />
          ))}
          {[44, 68, 92, 116, 140, 164].map((gy) => (
            <line
              key={`hl-${gy}`}
              x1={26}
              y1={gy}
              x2={154}
              y2={gy}
              stroke={palette.windowLight}
              strokeWidth={1.2}
            />
          ))}
          {[184, 206, 228, 250].map((gx) => (
            <line
              key={`vr-${gx}`}
              x1={gx}
              y1={32}
              x2={gx}
              y2={182}
              stroke={palette.buildingLight}
              strokeWidth={1.2}
            />
          ))}
          {[56, 82, 108, 134, 160].map((gy) => (
            <line
              key={`hr-${gy}`}
              x1={164}
              y1={gy}
              x2={280}
              y2={gy}
              stroke={palette.buildingLight}
              strokeWidth={1.2}
            />
          ))}

          {/* Architectural Courtyard Foliage Accents */}
          <circle cx={158} cy={148} r={24} fill={palette.foliage} />
          <circle cx={182} cy={136} r={19} fill={palette.accentSoft} />
          <circle cx={142} cy={166} r={18} fill={palette.accentSoft} />

          {/* Soft Ground Terrace Horizon */}
          <path
            d={`M 0,182 L 280,182 L 280,252 L ${rBL},252 Q 0,252 0,${252 - rBL} Z`}
            fill={palette.buildingLight}
          />

          {/* Left Executive (Tailored Dark Suit, Crisp Shirt, Accent Tie) */}
          <g>
            {/* Torso & Shoulders */}
            <path
              d="M 28,252 L 32,168 Q 34,142 62,136 L 86,132 L 106,136 Q 128,142 134,168 L 142,252 Z"
              fill={palette.suitPrimary}
            />
            {/* Crisp White Collar & Shirt V */}
            <polygon points="73,132 100,132 88,184" fill={palette.shirt} />
            {/* Neck & Tie */}
            <rect x={76} y={115} width={18} height={20} rx={6} fill={palette.skinLight} />
            <polygon points="84,138 91,138 94,174 87.5,186 81,174" fill={palette.tieAccent} />
            {/* Suit Lapels */}
            <polygon points="73,132 61,148 77,178 85,184" fill={palette.suitSecondary} />
            <polygon points="100,132 112,148 97,178 89,184" fill={palette.suitSecondary} />
            {/* Head & Hair */}
            <circle cx={86} cy={95} r={22} fill={palette.skinLight} />
            <path
              d="M 63,92 Q 62,67 86,67 Q 108,67 109,88 Q 103,77 86,78 Q 72,78 68,94 Z"
              fill={palette.hairDark}
            />
            {/* Extended Forearm into Handshake */}
            <path
              d="M 52,188 L 118,196 L 116,220 L 44,218 Z"
              fill={palette.suitPrimary}
            />
            <rect x={112} y={196} width={12} height={22} rx={3} fill={palette.shirt} />
          </g>

          {/* Right Senior Partner (Executive Slate Suit, Silver Hair) */}
          <g>
            {/* Torso & Shoulders */}
            <path
              d="M 188,252 L 194,154 Q 200,124 232,118 L 280,114 L 280,252 Z"
              fill={palette.suitSecondary}
            />
            {/* Shirt & Tie */}
            <polygon points="218,118 242,118 222,172" fill={palette.shirt} />
            <polygon points="222,126 230,126 226,164 220,170 218,162" fill={palette.accentBright} />
            {/* Lapel */}
            <polygon points="242,118 256,138 232,178 222,172" fill={palette.suitPrimary} />
            {/* Neck & Head */}
            <rect x={218} y={98} width={18} height={22} rx={6} fill={palette.skinMid} />
            <circle cx={222} cy={79} r={23} fill={palette.skinMid} />
            {/* Silver Hair */}
            <path
              d="M 200,72 Q 204,50 227,51 Q 248,53 246,79 Q 242,92 234,94 L 234,76 Q 230,64 214,66 Z"
              fill={palette.hairSilver}
            />
            {/* Subtle Glasses Line */}
            <line
              x1={199}
              y1={77}
              x2={212}
              y2={77}
              stroke={palette.lineStroke}
              strokeWidth={1.6}
            />
            {/* Extended Sleeve toward Handshake */}
            <path
              d="M 228,168 L 154,196 L 164,220 L 246,198 Z"
              fill={palette.suitSecondary}
            />
            <polygon points="154,196 164,220 174,216 164,192" fill={palette.shirt} />
          </g>

          {/* Focal Handshake Clasped Hands */}
          <g>
            <rect x={122} y={194} width={38} height={24} rx={11} fill={palette.skinLight} />
            <path
              d="M 134,194 L 158,194 Q 166,194 166,204 Q 166,216 154,218 L 132,218 Z"
              fill={palette.skinMid}
            />
            <line
              x1={134}
              y1={203}
              x2={152}
              y2={203}
              stroke={palette.lineStroke}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
            <line
              x1={136}
              y1={209}
              x2={153}
              y2={209}
              stroke={palette.lineStroke}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
            <line
              x1={139}
              y1={214}
              x2={151}
              y2={214}
              stroke={palette.lineStroke}
              strokeWidth={1.1}
              strokeLinecap="round"
            />
          </g>
        </g>
      ) : scene === 'boardroom' ? (
        <g>
          {/* Architectural Studio Wall Panels */}
          <rect x={28} y={24} width={236} height={154} rx={6} fill={palette.buildingLight} />
          <line x1={28} y1={178} x2={264} y2={178} stroke={palette.buildingDark} strokeWidth={1.4} />

          {/* Strategy Presentation Board */}
          <rect
            x={52}
            y={38}
            width={184}
            height={102}
            rx={6}
            fill={palette.shirt}
            stroke={palette.buildingDark}
            strokeWidth={1.6}
          />
          {/* Board Header Rule */}
          <rect x={68} y={52} width={64} height={6} rx={3} fill={palette.suitPrimary} />
          <rect x={68} y={64} width={44} height={4} rx={2} fill={palette.buildingMid} />
          {/* Board Bar Chart & Growth Trajectory */}
          <rect x={72} y={108} width={16} height={18} rx={2} fill={palette.buildingMid} />
          <rect x={98} y={96} width={16} height={30} rx={2} fill={palette.accentSoft} />
          <rect x={124} y={84} width={16} height={42} rx={2} fill={palette.suitSecondary} />
          <rect x={150} y={70} width={16} height={56} rx={2} fill={palette.accentBright} />
          <polyline
            points="78,100 106,86 132,74 158,58 198,52"
            fill="none"
            stroke={palette.suitPrimary}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={198} cy={52} r={4.5} fill={palette.accentBright} />
          {/* KPI Side Summary Lines */}
          <rect x={182} y={72} width={38} height={6} rx={3} fill={palette.buildingLight} />
          <rect x={182} y={84} width={30} height={5} rx={2.5} fill={palette.buildingMid} />
          <rect x={182} y={98} width={38} height={6} rx={3} fill={palette.buildingLight} />
          <rect x={182} y={110} width={24} height={5} rx={2.5} fill={palette.accentSoft} />

          {/* Two Consultants Seated Across Modern Table */}
          {/* Left Consultant */}
          <circle cx={72} cy={166} r={14} fill={palette.skinLight} />
          <path d="M 58,164 Q 58,148 73,149 Q 86,150 86,164 Q 78,156 64,158 Z" fill={palette.hairDark} />
          <path d="M 46,216 Q 48,186 72,184 Q 96,186 98,216 Z" fill={palette.suitPrimary} />

          {/* Right Consultant */}
          <circle cx={210} cy={164} r={14} fill={palette.skinMid} />
          <path d="M 196,162 Q 198,147 212,148 Q 224,149 224,164 Q 216,156 202,158 Z" fill={palette.hairSilver} />
          <path d="M 184,216 Q 186,186 210,184 Q 234,186 236,216 Z" fill={palette.suitSecondary} />

          {/* Sleek Conference Table */}
          <path d="M 28,214 L 266,214 L 280,252 L 16,252 Z" fill={palette.buildingDark} />
          <rect x={36} y={208} width={222} height={8} rx={3} fill={palette.suitPrimary} />
          {/* Open Strategy Portfolio & Laptop */}
          <rect x={108} y={194} width={64} height={14} rx={2} fill={palette.shirt} stroke={palette.suitPrimary} strokeWidth={1.2} />
          <rect x={122} y={182} width={36} height={24} rx={2} fill={palette.buildingLight} stroke={palette.suitPrimary} strokeWidth={1.4} />
        </g>
      ) : scene === 'growth' ? (
        <g>
          {/* Architectural Grid Backdrop */}
          {[56, 98, 140, 182, 224].map((gx) => (
            <line
              key={`ggx-${gx}`}
              x1={gx}
              y1={20}
              x2={gx}
              y2={232}
              stroke={palette.windowLight}
              strokeWidth={1}
            />
          ))}
          {[56, 98, 140, 182, 224].map((gy) => (
            <line
              key={`ggy-${gy}`}
              x1={22}
              y1={gy}
              x2={266}
              y2={gy}
              stroke={palette.windowLight}
              strokeWidth={1}
            />
          ))}

          {/* Ascending Precision Consulting Pillars */}
          <rect x={44} y={172} width={34} height={80} rx={4} fill={palette.buildingMid} />
          <rect x={92} y={142} width={34} height={110} rx={4} fill={palette.suitSecondary} />
          <rect x={140} y={108} width={34} height={144} rx={4} fill={palette.suitPrimary} />
          <rect x={188} y={68} width={38} height={184} rx={4} fill={palette.accentBright} />

          {/* Crisp Pillar Top Cap Accents */}
          <rect x={44} y={172} width={34} height={7} rx={2} fill={palette.shirt} />
          <rect x={92} y={142} width={34} height={7} rx={2} fill={palette.accentSoft} />
          <rect x={140} y={108} width={34} height={7} rx={2} fill={palette.accentBright} />
          <rect x={188} y={68} width={38} height={8} rx={2} fill={palette.shirt} />

          {/* Strategic Trajectory Curve + Arrowhead */}
          <path
            d="M 46,154 Q 112,130 156,82 T 236,34"
            fill="none"
            stroke={palette.suitPrimary}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <polygon points="246,26 224,29 237,46" fill={palette.suitPrimary} />

          {/* Milestone Nodes */}
          <circle cx={61} cy={148} r={6} fill={palette.shirt} stroke={palette.suitPrimary} strokeWidth={2.5} />
          <circle cx={109} cy={118} r={6} fill={palette.shirt} stroke={palette.suitPrimary} strokeWidth={2.5} />
          <circle cx={157} cy={82} r={6.5} fill={palette.accentBright} stroke={palette.shirt} strokeWidth={2.5} />

          {/* Clean Executive Metric Card Floating Top-Left */}
          <rect
            x={32}
            y={32}
            width={92}
            height={52}
            rx={8}
            fill={palette.shirt}
            stroke={palette.buildingDark}
            strokeWidth={1.4}
          />
          <rect x={44} y={44} width={40} height={6} rx={3} fill={palette.accentBright} />
          <rect x={44} y={56} width={64} height={5} rx={2.5} fill={palette.suitPrimary} />
          <rect x={44} y={67} width={48} height={4} rx={2} fill={palette.buildingMid} />
        </g>
      ) : (
        /* 'global' — Global Advisory Network */
        <g>
          {/* Subtle Concentric Orbit Rings */}
          <circle
            cx={148}
            cy={126}
            r={96}
            fill="none"
            stroke={palette.windowLight}
            strokeWidth={1.2}
            strokeDasharray="4 4"
          />
          <circle
            cx={148}
            cy={126}
            r={74}
            fill={palette.buildingLight}
            stroke={palette.suitPrimary}
            strokeWidth={2}
          />
          {/* Meridians & Parallels */}
          <ellipse
            cx={148}
            cy={126}
            rx={44}
            ry={74}
            fill="none"
            stroke={palette.suitSecondary}
            strokeWidth={1.4}
          />
          <ellipse
            cx={148}
            cy={126}
            rx={18}
            ry={74}
            fill="none"
            stroke={palette.suitSecondary}
            strokeWidth={1.2}
          />
          <line x1={74} y1={126} x2={222} y2={126} stroke={palette.suitSecondary} strokeWidth={1.4} />
          <ellipse
            cx={148}
            cy={94}
            rx={66}
            ry={14}
            fill="none"
            stroke={palette.buildingDark}
            strokeWidth={1.1}
          />
          <ellipse
            cx={148}
            cy={158}
            rx={66}
            ry={14}
            fill="none"
            stroke={palette.buildingDark}
            strokeWidth={1.1}
          />

          {/* Connecting Strategic Hub Arcs */}
          <path
            d="M 88,96 Q 146,56 206,92"
            fill="none"
            stroke={palette.accentBright}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path
            d="M 96,162 Q 154,194 214,148"
            fill="none"
            stroke={palette.suitPrimary}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* Advisory Hub Markers */}
          {[
            { cx: 88, cy: 96, r: 7, fill: palette.accentBright },
            { cx: 206, cy: 92, r: 8, fill: palette.suitPrimary },
            { cx: 148, cy: 126, r: 9, fill: palette.accentBright },
            { cx: 96, cy: 162, r: 6.5, fill: palette.suitSecondary },
            { cx: 214, cy: 148, r: 7, fill: palette.accentBright },
          ].map((node, idx) => (
            <g key={idx}>
              <circle cx={node.cx} cy={node.cy} r={node.r + 3.5} fill={palette.shirt} />
              <circle cx={node.cx} cy={node.cy} r={node.r} fill={node.fill} />
            </g>
          ))}

          {/* Bottom Horizon Accent Card */}
          <rect
            x={36}
            y={204}
            width={116}
            height={32}
            rx={6}
            fill={palette.shirt}
            stroke={palette.suitPrimary}
            strokeWidth={1.4}
          />
          <circle cx={52} cy={220} r={6} fill={palette.accentBright} />
          <rect x={66} y={214} width={70} height={5} rx={2.5} fill={palette.suitPrimary} />
          <rect x={66} y={223} width={48} height={4} rx={2} fill={palette.buildingMid} />
        </g>
      )}
    </g>
  );
}
