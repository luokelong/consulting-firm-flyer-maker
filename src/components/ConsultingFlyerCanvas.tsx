import React, { useMemo } from 'react';
import type {
  ConsultingServiceItem,
  HeroSceneId,
  HostTier,
  LogoStyleId,
  PaperConfig,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  FooterContactIcon,
  HeroSceneArtwork,
  HighlightCheckIcon,
  LogoMark,
  type ScenePalette,
  ServiceIcon,
} from './FlyerArtwork';
import {
  buildQrHorizontalRuns,
  generateQrMatrix,
  normalizeQrTargetUrl,
} from '../utils/qrCode';
import { wrapSvgText } from '../utils/svgTextWrap';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Low-ink crisp monochrome layout for office printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#94A3B8]'],
  },
  {
    id: 'emerald-teal',
    name: 'Emerald Teal',
    description: 'Deep ocean teal & vibrant emerald executive sweeps',
    isPro: true,
    swatchClasses: ['bg-[#00778B]', 'bg-[#2FA84F]', 'bg-[#FFFFFF]'],
  },
  {
    id: 'executive-navy',
    name: 'Executive Navy',
    description: 'Boardroom navy & steel blue with classic serif headings',
    isPro: true,
    swatchClasses: ['bg-[#142A4F]', 'bg-[#2563EB]', 'bg-[#FFFFFF]'],
  },
  {
    id: 'charcoal-gold',
    name: 'Charcoal Gold',
    description: 'Obsidian charcoal & champagne gold advisory aesthetic',
    isPro: true,
    swatchClasses: ['bg-[#1C2430]', 'bg-[#C49A45]', 'bg-[#FFFFFF]'],
  },
];

interface FlyerPalette {
  isInkSaver: boolean;
  pageFill: string;
  heroPrimary: string;
  heroSecondary: string;
  heroTopStrip: string;
  heroText: string;
  heroSubtext: string;
  logoPrimary: string;
  logoAccent: string;
  accentCurve: string;
  accentRule: string;
  headingFill: string;
  bodyFill: string;
  serviceBadgeFill: string;
  serviceBadgeStroke: string;
  serviceIconStroke: string;
  checkCircleFill: string;
  checkStroke: string;
  footerPrimary: string;
  footerSecondary: string;
  footerTopBorder: string | null;
  footerText: string;
  footerSubtext: string;
  footerDivider: string;
  footerPhoneCircle: string;
  footerPhoneIcon: string;
  footerSmallBadge: string;
  footerSmallIcon: string;
  qrBoxFill: string;
  qrBoxStroke: string;
  qrModuleFill: string;
  displayFont: string;
  bodyFont: string;
  isDisplaySerif: boolean;
  scene: ScenePalette;
}

const FLYER_PALETTES: Record<ThemeId, FlyerPalette> = {
  'ink-saver': {
    isInkSaver: true,
    pageFill: '#FFFFFF',
    heroPrimary: '#F5F7FA',
    heroSecondary: '#EAEFF5',
    heroTopStrip: '#E2E8F0',
    heroText: '#111827',
    heroSubtext: '#475569',
    logoPrimary: '#111827',
    logoAccent: '#64748B',
    accentCurve: '#111827',
    accentRule: '#111827',
    headingFill: '#111827',
    bodyFill: '#374151',
    serviceBadgeFill: '#F8FAFC',
    serviceBadgeStroke: '#111827',
    serviceIconStroke: '#111827',
    checkCircleFill: '#111827',
    checkStroke: '#FFFFFF',
    footerPrimary: '#F5F7FA',
    footerSecondary: '#EAEFF5',
    footerTopBorder: '#111827',
    footerText: '#111827',
    footerSubtext: '#475569',
    footerDivider: '#CBD5E1',
    footerPhoneCircle: '#111827',
    footerPhoneIcon: '#FFFFFF',
    footerSmallBadge: '#111827',
    footerSmallIcon: '#FFFFFF',
    qrBoxFill: '#FFFFFF',
    qrBoxStroke: '#111827',
    qrModuleFill: '#111827',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    isDisplaySerif: false,
    scene: {
      skyBg: '#F8FAFC',
      skyBand: '#F1F5F9',
      buildingLight: '#E2E8F0',
      buildingMid: '#CBD5E1',
      buildingDark: '#94A3B8',
      windowLight: '#FFFFFF',
      foliage: '#CBD5E1',
      suitPrimary: '#1F2937',
      suitSecondary: '#4B5563',
      shirt: '#FFFFFF',
      tieAccent: '#374151',
      skinLight: '#E5E7EB',
      skinMid: '#D1D5DB',
      hairDark: '#111827',
      hairSilver: '#9CA3AF',
      accentBright: '#334155',
      accentSoft: '#CBD5E1',
      lineStroke: '#1F2937',
      isMonochrome: true,
    },
  },
  'emerald-teal': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    heroPrimary: '#00778B',
    heroSecondary: '#1E9A55',
    heroTopStrip: '#33B146',
    heroText: '#FFFFFF',
    heroSubtext: '#E6F7F4',
    logoPrimary: '#FFFFFF',
    logoAccent: '#B7F0B1',
    accentCurve: '#4CC342',
    accentRule: '#4CC342',
    headingFill: '#141B22',
    bodyFill: '#475569',
    serviceBadgeFill: '#00778B',
    serviceBadgeStroke: '#00778B',
    serviceIconStroke: '#FFFFFF',
    checkCircleFill: '#00778B',
    checkStroke: '#FFFFFF',
    footerPrimary: '#007288',
    footerSecondary: '#3AB54A',
    footerTopBorder: null,
    footerText: '#FFFFFF',
    footerSubtext: '#DFF4F2',
    footerDivider: '#3D9AA8',
    footerPhoneCircle: '#FFFFFF',
    footerPhoneIcon: '#007288',
    footerSmallBadge: '#FFFFFF',
    footerSmallIcon: '#007288',
    qrBoxFill: '#FFFFFF',
    qrBoxStroke: '#FFFFFF',
    qrModuleFill: '#0F2933',
    displayFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    isDisplaySerif: false,
    scene: {
      skyBg: '#DDF0FA',
      skyBand: '#C3E3F5',
      buildingLight: '#9AC7E4',
      buildingMid: '#6CA6CD',
      buildingDark: '#4782AC',
      windowLight: '#D8EEFA',
      foliage: '#76C968',
      suitPrimary: '#16212C',
      suitSecondary: '#3F546A',
      shirt: '#FFFFFF',
      tieAccent: '#B8333A',
      skinLight: '#E8B89A',
      skinMid: '#D9A484',
      hairDark: '#2E231D',
      hairSilver: '#C9D2DC',
      accentBright: '#39B54A',
      accentSoft: '#A3E098',
      lineStroke: '#243442',
      isMonochrome: false,
    },
  },
  'executive-navy': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    heroPrimary: '#142A4F',
    heroSecondary: '#1F4278',
    heroTopStrip: '#2A5A9E',
    heroText: '#FFFFFF',
    heroSubtext: '#DCE7F7',
    logoPrimary: '#FFFFFF',
    logoAccent: '#93C5FD',
    accentCurve: '#3B82F6',
    accentRule: '#2563EB',
    headingFill: '#142A4F',
    bodyFill: '#475569',
    serviceBadgeFill: '#142A4F',
    serviceBadgeStroke: '#142A4F',
    serviceIconStroke: '#FFFFFF',
    checkCircleFill: '#1F4278',
    checkStroke: '#FFFFFF',
    footerPrimary: '#142A4F',
    footerSecondary: '#255596',
    footerTopBorder: null,
    footerText: '#FFFFFF',
    footerSubtext: '#D3E1F4',
    footerDivider: '#3A5E91',
    footerPhoneCircle: '#FFFFFF',
    footerPhoneIcon: '#142A4F',
    footerSmallBadge: '#FFFFFF',
    footerSmallIcon: '#142A4F',
    qrBoxFill: '#FFFFFF',
    qrBoxStroke: '#FFFFFF',
    qrModuleFill: '#142A4F',
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    isDisplaySerif: true,
    scene: {
      skyBg: '#E4EEF9',
      skyBand: '#CFE1F5',
      buildingLight: '#A8C3E2',
      buildingMid: '#789CC8',
      buildingDark: '#4D73A4',
      windowLight: '#E6F0FA',
      foliage: '#6B99C3',
      suitPrimary: '#0F1F3A',
      suitSecondary: '#314D75',
      shirt: '#FFFFFF',
      tieAccent: '#2563EB',
      skinLight: '#E8B89A',
      skinMid: '#D9A484',
      hairDark: '#1F2430',
      hairSilver: '#CBD5E1',
      accentBright: '#2563EB',
      accentSoft: '#93C5FD',
      lineStroke: '#1E293B',
      isMonochrome: false,
    },
  },
  'charcoal-gold': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    heroPrimary: '#1C2430',
    heroSecondary: '#293445',
    heroTopStrip: '#334155',
    heroText: '#FFFFFF',
    heroSubtext: '#E2E6EC',
    logoPrimary: '#FFFFFF',
    logoAccent: '#D9B462',
    accentCurve: '#C49A45',
    accentRule: '#C49A45',
    headingFill: '#1C2430',
    bodyFill: '#475569',
    serviceBadgeFill: '#1C2430',
    serviceBadgeStroke: '#C49A45',
    serviceIconStroke: '#F2DC9F',
    checkCircleFill: '#1C2430',
    checkStroke: '#F2DC9F',
    footerPrimary: '#1C2430',
    footerSecondary: '#2E3A4C',
    footerTopBorder: '#C49A45',
    footerText: '#FFFFFF',
    footerSubtext: '#DCE1E8',
    footerDivider: '#4B596E',
    footerPhoneCircle: '#C49A45',
    footerPhoneIcon: '#1C2430',
    footerSmallBadge: '#C49A45',
    footerSmallIcon: '#1C2430',
    qrBoxFill: '#FFFFFF',
    qrBoxStroke: '#C49A45',
    qrModuleFill: '#1C2430',
    displayFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    isDisplaySerif: true,
    scene: {
      skyBg: '#F4F1EA',
      skyBand: '#EAE4D8',
      buildingLight: '#D5CCB9',
      buildingMid: '#B5AA96',
      buildingDark: '#8A806E',
      windowLight: '#F7F4EE',
      foliage: '#B89E68',
      suitPrimary: '#1A222D',
      suitSecondary: '#3E4B5E',
      shirt: '#FFFFFF',
      tieAccent: '#C49A45',
      skinLight: '#E8B89A',
      skinMid: '#D9A484',
      hairDark: '#23201E',
      hairSilver: '#CBD2DA',
      accentBright: '#C49A45',
      accentSoft: '#E2CA91',
      lineStroke: '#1C2430',
      isMonochrome: false,
    },
  },
};

export interface ConsultingFlyerData {
  firmName: string;
  firmSubName: string;
  logoStyle: LogoStyleId;
  headline: string;
  tagline: string;
  heroScene: HeroSceneId;
  aboutHeading: string;
  aboutBody: string;
  highlightsHeading: string;
  highlightsIntro: string;
  highlights: [string, string, string];
  services: [
    ConsultingServiceItem,
    ConsultingServiceItem,
    ConsultingServiceItem,
    ConsultingServiceItem,
  ];
  contactCta: string;
  phone: string;
  address: string;
  website: string;
  email: string;
  showQrCode: boolean;
}

export interface ConsultingFlyerCanvasProps {
  data: ConsultingFlyerData;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function ConsultingFlyerCanvas({
  data,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: ConsultingFlyerCanvasProps) {
  const palette = FLYER_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt: W, heightPt: H, marginPt: M } = paper;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Responsive proportional layout metrics calibrated for US Letter (612x792) and A4 (595.28x841.89)
  const heroBottom = Math.round(H * 0.388);
  const footerHeight = 112;
  const footerTop = H - footerHeight;
  const middleHeight = footerTop - heroBottom;

  // Curved top-right illustration frame geometry (matches reference sweep)
  const frameX = Math.round(W * 0.505);
  const frameY = 34;
  const frameW = W - frameX;
  const frameH = heroBottom - frameY + 2;
  const frameCornerR = Math.round(26 * (frameW / 280));

  // Sweeping Hero Left Panel & Layered Flat Tonal Bands (Zero gradients for 100% svg2pdf.js fidelity)
  // Hugs the top and left contour of the visual panel cleanly so no background sliver leaks through
  const heroMainPath = `
    M 0,0
    L ${W},0
    L ${W},${frameY}
    L ${frameX + frameCornerR},${frameY}
    Q ${frameX},${frameY} ${frameX},${frameY + frameCornerR}
    L ${frameX},${heroBottom - 34}
    C ${frameX},${heroBottom + 6} ${frameX - 36},${heroBottom + 8} ${frameX - 74},${heroBottom + 8}
    L 0,${heroBottom + 8}
    Z
  `;

  // Layered upper diagonal flat tonal sweep inside the hero (recreates emerald-to-teal depth cleanly)
  const heroSecondaryBand = `
    M 0,0
    L ${W},0
    L ${W},${frameY}
    L ${frameX + frameCornerR},${frameY}
    Q ${frameX},${frameY} ${frameX},${frameY + frameCornerR}
    L ${frameX},${Math.round(heroBottom * 0.56)}
    C ${Math.round(frameX * 0.68)},${Math.round(heroBottom * 0.52)} ${Math.round(frameX * 0.34)},${Math.round(heroBottom * 0.42)} 0,${Math.round(heroBottom * 0.38)}
    Z
  `;

  // Sleek top edge tonal accent strip
  const heroTopBand = `
    M 0,0
    L ${W},0
    L ${W},${frameY}
    L ${frameX + frameCornerR},${frameY}
    Q ${frameX},${frameY} ${frameX - 10},${frameY + 20}
    C ${Math.round(frameX * 0.6)},${Math.round(heroBottom * 0.24)} ${Math.round(frameX * 0.25)},${Math.round(heroBottom * 0.16)} 0,${Math.round(heroBottom * 0.14)}
    Z
  `;

  // Crisp accent curve wrapping smoothly around top-left, left, and bottom of the curved visual panel
  const accentCurvePath = `
    M ${W},${frameY - 9}
    L ${frameX + frameCornerR + 4},${frameY - 9}
    Q ${frameX - 9},${frameY - 9} ${frameX - 9},${frameY + frameCornerR + 4}
    L ${frameX - 9},${frameY + frameH - 28}
    Q ${frameX - 9},${frameY + frameH + 9} ${frameX + 28},${frameY + frameH + 9}
    L ${W},${frameY + frameH + 9}
  `;

  // Middle two-column layout coordinates (strictly inside 36pt safe margin)
  const leftColX = M;
  const leftColW = Math.round(W * 0.385);
  const rightColX = Math.round(W * 0.525);
  const serviceBadgeSize = 40;
  const serviceTextX = rightColX + serviceBadgeSize + 14;
  const serviceTextW = W - M - serviceTextX;

  // About Us + Highlights vertical anchor points
  const aboutTopY = heroBottom + Math.round(middleHeight * 0.13);
  const dividerY = heroBottom + Math.round(middleHeight * 0.52);
  const highlightsTopY = dividerY + 34;

  // Sweeping bottom-left curved divider (signature reference motif)
  const dividerCurveStartX = palette.isInkSaver ? M : 0;
  const dividerCurveBendX = Math.round(W * 0.36);
  const dividerCurveEndX = Math.round(W * 0.495);
  const highlightsDividerPath = `
    M ${dividerCurveStartX},${dividerY}
    L ${dividerCurveBendX},${dividerY}
    Q ${dividerCurveBendX + 36},${dividerY} ${dividerCurveBendX + 52},${dividerY + 34}
    L ${dividerCurveEndX},${footerTop}
  `;

  // Footer coordinates (all text, icons, and QR strictly within 36pt left/right/bottom margins)
  const footerContentMidY = footerTop + 42;
  const qrSize = 58;
  const qrX = W - M - qrSize;
  const qrY = footerTop + 14; // Bottom of QR = footerTop + 72 = H - 40 (inside 36pt safe margin!)
  const phoneCircleR = 18;
  const phoneCircleCx = M + phoneCircleR;
  const phoneTextX = M + phoneCircleR * 2 + 12;
  const footerDividerX = Math.round(W * 0.43);
  const contactColX = footerDividerX + 18;
  const contactTextX = contactColX + 19;
  const contactMaxW = (data.showQrCode ? qrX - 16 : W - M) - contactTextX;

  // Footer right-side tonal sweep (flat vector path, no gradients)
  const footerSecondaryPath = `
    M ${Math.round(W * 0.68)},${footerTop}
    L ${W},${footerTop}
    L ${W},${H}
    L ${Math.round(W * 0.58)},${H}
    Q ${Math.round(W * 0.63)},${footerTop + footerHeight * 0.45} ${Math.round(W * 0.68)},${footerTop}
    Z
  `;

  // Wrapped text arrays
  const headlineMaxW = frameX - M - 24;
  const headlineLines = useMemo(
    () =>
      wrapSvgText(data.headline || 'Your Trusted Partner in Consulting', headlineMaxW, 31, {
        maxLines: 3,
        fontWeight: 700,
        isSerif: palette.isDisplaySerif,
      }),
    [data.headline, headlineMaxW, palette.isDisplaySerif]
  );

  const taglineLines = useMemo(
    () =>
      wrapSvgText(
        data.tagline ||
          'Practical strategies designed to solve challenges and drive lasting growth.',
        headlineMaxW + 8,
        10.2,
        { maxLines: 2, fontWeight: 400 }
      ),
    [data.tagline, headlineMaxW]
  );

  const aboutLines = useMemo(
    () => wrapSvgText(data.aboutBody, leftColW, 9.2, { maxLines: 6, fontWeight: 400 }),
    [data.aboutBody, leftColW]
  );

  const highlightsHeadingLines = useMemo(
    () =>
      wrapSvgText(
        data.highlightsHeading || 'Smart Solutions for Every Business',
        leftColW - 10,
        14.2,
        { maxLines: 2, fontWeight: 700, isSerif: palette.isDisplaySerif }
      ),
    [data.highlightsHeading, leftColW, palette.isDisplaySerif]
  );

  const highlightsIntroLines = useMemo(
    () =>
      wrapSvgText(data.highlightsIntro, leftColW - 6, 9, {
        maxLines: 2,
        fontWeight: 400,
      }),
    [data.highlightsIntro, leftColW]
  );

  const wrappedHighlights = useMemo(
    () =>
      data.highlights.map((item) =>
        wrapSvgText(item, leftColW - 18, 8.8, { maxLines: 1, fontWeight: 400 })[0] ?? ''
      ),
    [data.highlights, leftColW]
  );

  const wrappedServices = useMemo(
    () =>
      data.services.map((svc) => ({
        ...svc,
        titleLine:
          wrapSvgText(svc.title || 'Advisory Service', serviceTextW, 11.2, {
            maxLines: 1,
            fontWeight: 700,
          })[0] ?? 'Advisory Service',
        descLines: wrapSvgText(svc.description, serviceTextW, 8.7, {
          maxLines: 3,
          fontWeight: 400,
        }),
      })),
    [data.services, serviceTextW]
  );

  const contactRows = useMemo(
    () => [
      {
        kind: 'pin' as const,
        text:
          wrapSvgText(data.address || '450 Market Street, Suite 900', contactMaxW, 8.8, {
            maxLines: 1,
          })[0] ?? '',
      },
      {
        kind: 'globe' as const,
        text:
          wrapSvgText(data.website || 'www.northbridgeadvisory.com', contactMaxW, 8.8, {
            maxLines: 1,
          })[0] ?? '',
      },
      {
        kind: 'mail' as const,
        text:
          wrapSvgText(data.email || 'hello@northbridgeadvisory.com', contactMaxW, 8.8, {
            maxLines: 1,
          })[0] ?? '',
      },
    ],
    [data.address, data.website, data.email, contactMaxW]
  );

  // Real scannable pure-vector QR code matrix computed offline from Website URL
  const qrRenderData = useMemo(() => {
    if (!data.showQrCode) return null;
    const targetUrl = normalizeQrTargetUrl(data.website);
    const matrix = generateQrMatrix(targetUrl);
    const runs = buildQrHorizontalRuns(matrix);
    return { size: matrix.size, runs };
  }, [data.showQrCode, data.website]);

  const phoneDisplay =
    wrapSvgText(data.phone || '(555) 234-8910', footerDividerX - phoneTextX - 10, 14.5, {
      maxLines: 1,
      fontWeight: 700,
    })[0] ?? '(555) 234-8910';

  const firmTopLine =
    wrapSvgText((data.firmName || 'NORTHBRIDGE').toUpperCase(), headlineMaxW - 38, 10.8, {
      maxLines: 1,
      fontWeight: 700,
      letterSpacing: 0.9,
    })[0] ?? 'NORTHBRIDGE';
  const firmBottomLine =
    wrapSvgText((data.firmSubName || 'ADVISORY GROUP').toUpperCase(), headlineMaxW - 38, 9.6, {
      maxLines: 1,
      fontWeight: 400,
      letterSpacing: 1.1,
    })[0] ?? '';

  // Service vertical distribution inside the right column
  const servicesAreaTop = heroBottom + Math.round(middleHeight * 0.11);
  const servicesAreaBottom = footerTop - Math.round(middleHeight * 0.08);
  const serviceStepY = (servicesAreaBottom - servicesAreaTop) / 4;

  // Headline vertical placement scaled smoothly to hero height
  const headlineStartY = Math.round(heroBottom * 0.42);
  const headlineLeading = 36;
  const taglineStartY = headlineStartY + headlineLines.length * headlineLeading + 10;

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${data.firmName || 'Consulting Firm'} Flyer - ${paper.shortLabel}`}
      >
        {/* 1. Full-Bleed Flat Sheet Background */}
        <rect x={0} y={0} width={W} height={H} fill={palette.pageFill} />

        {/* 2. Top-Right Curved Pure-Vector Business Scene */}
        <HeroSceneArtwork
          scene={data.heroScene}
          x={frameX}
          y={frameY}
          width={frameW}
          height={frameH}
          palette={palette.scene}
        />

        {/* 3. Sweeping Left Hero Shape & Layered Flat Tonal Bands */}
        <path d={heroMainPath} fill={palette.heroPrimary} />
        <path d={heroSecondaryBand} fill={palette.heroSecondary} />
        <path d={heroTopBand} fill={palette.heroTopStrip} />

        {/* Crisp bottom rule on Ink Saver hero */}
        {palette.isInkSaver ? (
          <path
            d={`M 0,${heroBottom + 8} L ${frameX - 74},${heroBottom + 8}`}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth={1}
          />
        ) : null}

        {/* 4. Signature Accent Arc Hugging the Curved Visual Panel */}
        <path
          d={accentCurvePath}
          fill="none"
          stroke={palette.accentCurve}
          strokeWidth={1.65}
          strokeLinecap="round"
        />

        {/* 5. Top-Left Firm Logo Lockup (strictly inside 36pt margin) */}
        <g>
          <LogoMark
            style={data.logoStyle}
            x={M}
            y={M}
            size={28}
            color={palette.logoPrimary}
            accentColor={palette.logoAccent}
          />
          <text
            x={M + 36}
            y={firmBottomLine ? M + 12.5 : M + 18}
            fill={palette.heroText}
            fontFamily={palette.bodyFont}
            fontSize={10.8}
            fontWeight={700}
            letterSpacing={0.9}
            dominantBaseline="alphabetic"
          >
            {firmTopLine}
          </text>
          {firmBottomLine ? (
            <text
              x={M + 36}
              y={M + 25}
              fill={palette.heroSubtext}
              fontFamily={palette.bodyFont}
              fontSize={9.4}
              fontWeight={400}
              letterSpacing={1.1}
              dominantBaseline="alphabetic"
            >
              {firmBottomLine}
            </text>
          ) : null}
        </g>

        {/* 6. Hero Display Headline & Tagline */}
        <g>
          {headlineLines.map((line, idx) => (
            <text
              key={`hl-${idx}`}
              x={M}
              y={headlineStartY + idx * headlineLeading}
              fill={palette.heroText}
              fontFamily={palette.displayFont}
              fontSize={31}
              fontWeight={700}
              letterSpacing={-0.3}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}

          {taglineLines.map((line, idx) => (
            <text
              key={`tl-${idx}`}
              x={M}
              y={taglineStartY + idx * 15}
              fill={palette.heroSubtext}
              fontFamily={palette.bodyFont}
              fontSize={10.2}
              fontWeight={400}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
        </g>

        {/* 7. Middle Left Column: About Us */}
        <g>
          <text
            x={leftColX}
            y={aboutTopY}
            fill={palette.headingFill}
            fontFamily={palette.displayFont}
            fontSize={15}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {data.aboutHeading || 'About Us'}
          </text>
          <rect
            x={leftColX}
            y={aboutTopY + 9}
            width={74}
            height={3}
            rx={1.5}
            fill={palette.accentRule}
          />
          {aboutLines.map((line, idx) => (
            <text
              key={`about-${idx}`}
              x={leftColX}
              y={aboutTopY + 30 + idx * 14.5}
              fill={palette.bodyFill}
              fontFamily={palette.bodyFont}
              fontSize={9.2}
              fontWeight={400}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
        </g>

        {/* 8. Sweeping Curved Divider Framing Value Highlights */}
        <path
          d={highlightsDividerPath}
          fill="none"
          stroke={palette.accentCurve}
          strokeWidth={1.35}
          strokeLinecap="round"
        />

        {/* 9. Middle Bottom-Left Column: Smart Solutions & 3 Fixed Highlights */}
        <g>
          {highlightsHeadingLines.map((line, idx) => (
            <text
              key={`hh-${idx}`}
              x={leftColX}
              y={highlightsTopY + idx * 18.5}
              fill={palette.headingFill}
              fontFamily={palette.displayFont}
              fontSize={14.2}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}

          {highlightsIntroLines.map((line, idx) => (
            <text
              key={`hi-${idx}`}
              x={leftColX}
              y={highlightsTopY + highlightsHeadingLines.length * 18.5 + 8 + idx * 13.5}
              fill={palette.bodyFill}
              fontFamily={palette.bodyFont}
              fontSize={9}
              fontWeight={400}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}

          {wrappedHighlights.map((text, idx) => {
            const rowY =
              highlightsTopY +
              highlightsHeadingLines.length * 18.5 +
              highlightsIntroLines.length * 13.5 +
              22 +
              idx * 21;
            return (
              <g key={`hl-item-${idx}`}>
                <HighlightCheckIcon
                  cx={leftColX + 6}
                  cy={rowY - 3}
                  radius={5.5}
                  circleFill={palette.checkCircleFill}
                  checkStroke={palette.checkStroke}
                />
                <text
                  x={leftColX + 18}
                  y={rowY}
                  fill={palette.bodyFill}
                  fontFamily={palette.bodyFont}
                  fontSize={8.8}
                  fontWeight={400}
                  dominantBaseline="alphabetic"
                >
                  {text}
                </text>
              </g>
            );
          })}
        </g>

        {/* 10. Middle Right Column: 4 Fixed Core Consulting Services */}
        <g>
          {wrappedServices.map((svc, idx) => {
            const rowTop = servicesAreaTop + idx * serviceStepY;
            const badgeY = rowTop + 4;
            return (
              <g key={svc.id}>
                <rect
                  x={rightColX}
                  y={badgeY}
                  width={serviceBadgeSize}
                  height={serviceBadgeSize}
                  rx={10}
                  fill={palette.serviceBadgeFill}
                  stroke={palette.serviceBadgeStroke}
                  strokeWidth={palette.isInkSaver ? 1.3 : 1}
                />
                <ServiceIcon
                  icon={svc.icon}
                  x={rightColX + 8}
                  y={badgeY + 8}
                  size={24}
                  strokeColor={palette.serviceIconStroke}
                />
                <text
                  x={serviceTextX}
                  y={rowTop + 13}
                  fill={palette.headingFill}
                  fontFamily={palette.bodyFont}
                  fontSize={11.2}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {svc.titleLine}
                </text>
                {svc.descLines.map((line, lIdx) => (
                  <text
                    key={`${svc.id}-d-${lIdx}`}
                    x={serviceTextX}
                    y={rowTop + 27 + lIdx * 12.6}
                    fill={palette.bodyFill}
                    fontFamily={palette.bodyFont}
                    fontSize={8.7}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </g>

        {/* 11. Anchored Contact Footer Band */}
        <g>
          <rect
            x={0}
            y={footerTop}
            width={W}
            height={footerHeight}
            fill={palette.footerPrimary}
          />
          <path d={footerSecondaryPath} fill={palette.footerSecondary} />

          {palette.footerTopBorder ? (
            <line
              x1={0}
              y1={footerTop}
              x2={W}
              y2={footerTop}
              stroke={palette.footerTopBorder}
              strokeWidth={1.6}
            />
          ) : null}

          {/* Left Contact CTA + Phone */}
          <FooterContactIcon
            kind="phone"
            cx={phoneCircleCx}
            cy={footerContentMidY}
            radius={phoneCircleR}
            badgeFill={palette.footerPhoneCircle}
            iconColor={palette.footerPhoneIcon}
          />
          <text
            x={phoneTextX}
            y={footerContentMidY - 5}
            fill={palette.footerSubtext}
            fontFamily={palette.bodyFont}
            fontSize={9}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {data.contactCta || 'Contact us today!'}
          </text>
          <text
            x={phoneTextX}
            y={footerContentMidY + 13}
            fill={palette.footerText}
            fontFamily={palette.bodyFont}
            fontSize={14.5}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {phoneDisplay}
          </text>

          {/* Subtle Vertical Footer Divider */}
          <line
            x1={footerDividerX}
            y1={footerTop + 18}
            x2={footerDividerX}
            y2={footerTop + 68}
            stroke={palette.footerDivider}
            strokeWidth={0.9}
          />

          {/* Center Contact Rows (Address, Website, Email) */}
          {contactRows.map((row, idx) => {
            const rowY = footerTop + 26 + idx * 19;
            return (
              <g key={row.kind}>
                <FooterContactIcon
                  kind={row.kind}
                  cx={contactColX + 6}
                  cy={rowY - 3}
                  radius={6}
                  badgeFill={palette.footerSmallBadge}
                  iconColor={palette.footerSmallIcon}
                />
                <text
                  x={contactTextX}
                  y={rowY}
                  fill={palette.footerText}
                  fontFamily={palette.bodyFont}
                  fontSize={8.8}
                  fontWeight={400}
                  dominantBaseline="alphabetic"
                >
                  {row.text}
                </text>
              </g>
            );
          })}

          {/* Right Scannable Pure-Vector QR Code */}
          {qrRenderData ? (
            <g>
              <rect
                x={qrX}
                y={qrY}
                width={qrSize}
                height={qrSize}
                rx={4}
                fill={palette.qrBoxFill}
                stroke={palette.qrBoxStroke}
                strokeWidth={palette.isInkSaver ? 1 : 0.8}
              />
              {(() => {
                const quietPad = 5;
                const innerSize = qrSize - quietPad * 2;
                const modulePt = innerSize / qrRenderData.size;
                const originX = qrX + quietPad;
                const originY = qrY + quietPad;
                return (
                  <g>
                    {qrRenderData.runs.map((run, idx) => (
                      <rect
                        key={idx}
                        x={originX + run.col * modulePt}
                        y={originY + run.row * modulePt}
                        width={run.width * modulePt + 0.06}
                        height={modulePt + 0.06}
                        fill={palette.qrModuleFill}
                      />
                    ))}
                  </g>
                );
              })()}
            </g>
          ) : null}
        </g>

        {/* 12. Conditional Free-Tier Centered Footer Watermark (Ink Saver + Free tier ONLY) */}
        {showFreeWatermark ? (
          <text
            x={W / 2}
            y={H - 13}
            fill="#8A94A6"
            fontFamily={palette.bodyFont}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
