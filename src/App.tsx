import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  ConsultingFlyerCanvas,
  THEME_OPTIONS,
  type ConsultingFlyerData,
} from './components/ConsultingFlyerCanvas';
import type {
  ConsultingServiceItem,
  HeroSceneId,
  HostContext,
  HostTier,
  LogoStyleId,
  PaperSize,
  ServiceIconId,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface FlyerFormState extends ConsultingFlyerData, Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'consulting-firm-flyer-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const LOGO_STYLE_OPTIONS: Array<{ id: LogoStyleId; label: string }> = [
  { id: 'burst', label: 'Burst' },
  { id: 'crest', label: 'Crest' },
  { id: 'bars', label: 'Bars' },
  { id: 'diamond', label: 'Diamond' },
];

const HERO_SCENE_OPTIONS: Array<{ id: HeroSceneId; label: string }> = [
  { id: 'handshake', label: 'Partnership' },
  { id: 'boardroom', label: 'Boardroom' },
  { id: 'growth', label: 'Growth' },
  { id: 'global', label: 'Global' },
];

const SERVICE_ICON_OPTIONS: Array<{ id: ServiceIconId; label: string }> = [
  { id: 'strategy', label: 'Strategy' },
  { id: 'finance', label: 'Finance' },
  { id: 'talent', label: 'Talent' },
  { id: 'research', label: 'Research' },
  { id: 'operations', label: 'Operations' },
  { id: 'advisory', label: 'Advisory' },
];

const DEFAULT_SERVICES: [
  ConsultingServiceItem,
  ConsultingServiceItem,
  ConsultingServiceItem,
  ConsultingServiceItem,
] = [
  {
    id: 'service-1',
    icon: 'strategy',
    title: 'Business Strategy',
    description:
      'Tailored roadmaps aligning vision, goals, and sustainable long-term growth plans.',
  },
  {
    id: 'service-2',
    icon: 'finance',
    title: 'Financial Advisory',
    description:
      'Structured planning designed to manage risk, improve cash flow, and lift margins.',
  },
  {
    id: 'service-3',
    icon: 'talent',
    title: 'HR & Talent Solutions',
    description:
      'Practical guidance to build strong leadership teams and boost workforce retention.',
  },
  {
    id: 'service-4',
    icon: 'research',
    title: 'Market Research',
    description:
      'Actionable industry insights helping leaders make clear, data-backed decisions.',
  },
];

const DEFAULT_FORM_STATE: FlyerFormState = {
  paperSize: 'letter',
  themeId: 'ink-saver',
  firmName: 'NORTHBRIDGE',
  firmSubName: 'ADVISORY GROUP',
  logoStyle: 'burst',
  headline: 'Your Trusted Partner in Consulting',
  tagline: 'Expert solutions designed to solve challenges and build lasting growth.',
  heroScene: 'handshake',
  aboutHeading: 'About Us',
  aboutBody:
    'We are an independent consulting firm dedicated to helping organizations grow, adapt, and succeed. By combining deep industry knowledge with practical execution, we deliver measurable results that build long-term value.',
  highlightsHeading: 'Smart Solutions for Every Business',
  highlightsIntro:
    'Customized consulting engagements built to sharpen operations and accelerate results.',
  highlights: [
    'Experienced cross-industry consultants',
    'Transparent and collaborative approach',
    'Commitment to measurable client outcomes',
  ],
  services: DEFAULT_SERVICES,
  contactCta: 'Contact us today!',
  phone: '(555) 234-8910',
  address: '450 Market Street, Suite 900',
  website: 'www.northbridgeadvisory.com',
  email: 'hello@northbridgeadvisory.com',
  showQrCode: true,
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_LOGO_STYLES = new Set<LogoStyleId>(LOGO_STYLE_OPTIONS.map((o) => o.id));
const VALID_HERO_SCENES = new Set<HeroSceneId>(HERO_SCENE_OPTIONS.map((o) => o.id));
const VALID_SERVICE_ICONS = new Set<ServiceIconId>(SERVICE_ICON_OPTIONS.map((o) => o.id));

function readString(raw: unknown, fallback: string, maxLen: number): string {
  return typeof raw === 'string' ? raw.slice(0, maxLen) : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: FlyerFormState
): FlyerFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;
  const logoStyle: LogoStyleId =
    typeof raw.logoStyle === 'string' && VALID_LOGO_STYLES.has(raw.logoStyle as LogoStyleId)
      ? (raw.logoStyle as LogoStyleId)
      : defaults.logoStyle;
  const heroScene: HeroSceneId =
    typeof raw.heroScene === 'string' && VALID_HERO_SCENES.has(raw.heroScene as HeroSceneId)
      ? (raw.heroScene as HeroSceneId)
      : defaults.heroScene;

  const rawHighlights = Array.isArray(raw.highlights) ? raw.highlights : [];
  const highlights: [string, string, string] = [
    readString(rawHighlights[0], defaults.highlights[0], 56),
    readString(rawHighlights[1], defaults.highlights[1], 56),
    readString(rawHighlights[2], defaults.highlights[2], 56),
  ];

  const rawServices = Array.isArray(raw.services) ? raw.services : [];
  const sanitizeService = (idx: 0 | 1 | 2 | 3): ConsultingServiceItem => {
    const def = defaults.services[idx];
    const candidate = rawServices[idx];
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      return { ...def };
    }
    const rec = candidate as Record<string, unknown>;
    const icon: ServiceIconId =
      typeof rec.icon === 'string' && VALID_SERVICE_ICONS.has(rec.icon as ServiceIconId)
        ? (rec.icon as ServiceIconId)
        : def.icon;
    return {
      id: def.id,
      icon,
      title: readString(rec.title, def.title, 34),
      description: readString(rec.description, def.description, 120),
    };
  };

  return {
    paperSize,
    themeId,
    firmName: readString(raw.firmName, defaults.firmName, 32),
    firmSubName: readString(raw.firmSubName, defaults.firmSubName, 32),
    logoStyle,
    headline: readString(raw.headline, defaults.headline, 54),
    tagline: readString(raw.tagline, defaults.tagline, 110),
    heroScene,
    aboutHeading: readString(raw.aboutHeading, defaults.aboutHeading, 32),
    aboutBody: readString(raw.aboutBody, defaults.aboutBody, 260),
    highlightsHeading: readString(raw.highlightsHeading, defaults.highlightsHeading, 48),
    highlightsIntro: readString(raw.highlightsIntro, defaults.highlightsIntro, 110),
    highlights,
    services: [
      sanitizeService(0),
      sanitizeService(1),
      sanitizeService(2),
      sanitizeService(3),
    ],
    contactCta: readString(raw.contactCta, defaults.contactCta, 30),
    phone: readString(raw.phone, defaults.phone, 24),
    address: readString(raw.address, defaults.address, 56),
    website: readString(raw.website, defaults.website, 64),
    email: readString(raw.email, defaults.email, 56),
    showQrCode: typeof raw.showQrCode === 'boolean' ? raw.showQrCode : defaults.showQrCode,
  };
}

function toSafeFilename(firmName: string): string {
  const slug = firmName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${slug ? `${slug}-consulting-flyer` : TOOL_SLUG}.pdf`;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const { paperSize, themeId } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const [activeServiceIdx, setActiveServiceIdx] = useState<0 | 1 | 2 | 3>(0);

  const updateFormField = useCallback(
    <K extends keyof FlyerFormState>(field: K, value: FlyerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const updateHighlight = useCallback(
    (index: 0 | 1 | 2, value: string) => {
      setFormState((prev) => {
        const next: [string, string, string] = [...prev.highlights];
        next[index] = value;
        return { ...prev, highlights: next };
      });
    },
    [setFormState]
  );

  const updateService = useCallback(
    <K extends keyof ConsultingServiceItem>(
      index: 0 | 1 | 2 | 3,
      field: K,
      value: ConsultingServiceItem[K]
    ) => {
      setFormState((prev) => {
        const next: FlyerFormState['services'] = [
          { ...prev.services[0] },
          { ...prev.services[1] },
          { ...prev.services[2] },
          { ...prev.services[3] },
        ];
        next[index] = { ...next[index], [field]: value };
        return { ...prev, services: next };
      });
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    setActiveServiceIdx(0);
    showToast({
      tone: 'info',
      title: 'Flyer reset',
      detail: 'Restored default consulting copy, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(formState.firmName);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const activeService = formState.services[activeServiceIdx];

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Brand & Hero */}
      <section aria-labelledby="section-brand" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-brand" className="text-xs font-semibold text-slate-900">
            1. Brand &amp; Hero
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <label htmlFor="firm-name" className="text-xs font-medium text-slate-700 block">
              Firm Name
            </label>
            <input
              id="firm-name"
              type="text"
              value={formState.firmName}
              maxLength={32}
              onChange={(e) => updateFormField('firmName', e.target.value)}
              placeholder="NORTHBRIDGE"
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="firm-subname" className="text-xs font-medium text-slate-700 block">
              Firm Sub-Label
            </label>
            <input
              id="firm-subname"
              type="text"
              value={formState.firmSubName}
              maxLength={32}
              onChange={(e) => updateFormField('firmSubName', e.target.value)}
              placeholder="ADVISORY GROUP"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Emblem Mark</span>
          <div
            role="group"
            aria-label="Emblem mark style"
            className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
          >
            {LOGO_STYLE_OPTIONS.map((opt) => {
              const selected = formState.logoStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('logoStyle', opt.id)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="hero-headline" className="text-xs font-medium text-slate-700">
              Headline
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.headline.length}/54
            </span>
          </div>
          <input
            id="hero-headline"
            type="text"
            value={formState.headline}
            maxLength={54}
            onChange={(e) => updateFormField('headline', e.target.value)}
            placeholder="Your Trusted Partner in Consulting"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="hero-tagline" className="text-xs font-medium text-slate-700">
              Tagline
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.tagline.length}/110
            </span>
          </div>
          <input
            id="hero-tagline"
            type="text"
            value={formState.tagline}
            maxLength={110}
            onChange={(e) => updateFormField('tagline', e.target.value)}
            placeholder="Expert solutions designed to solve challenges..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Hero Vector Illustration
          </span>
          <div
            role="group"
            aria-label="Hero vector illustration preset"
            className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
          >
            {HERO_SCENE_OPTIONS.map((opt) => {
              const selected = formState.heroScene === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateFormField('heroScene', opt.id)}
                  className={`py-1.5 px-1.5 rounded-lg text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. About & Value Highlights */}
      <section aria-labelledby="section-about" className="space-y-3.5">
        <h2 id="section-about" className="text-xs font-semibold text-slate-900">
          2. About &amp; Highlights
        </h2>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="about-heading" className="text-xs font-medium text-slate-700">
              About Heading
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.aboutHeading.length}/32
            </span>
          </div>
          <input
            id="about-heading"
            type="text"
            value={formState.aboutHeading}
            maxLength={32}
            onChange={(e) => updateFormField('aboutHeading', e.target.value)}
            placeholder="About Us"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="about-body" className="text-xs font-medium text-slate-700">
              Firm Overview
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.aboutBody.length}/260
            </span>
          </div>
          <textarea
            id="about-body"
            rows={3}
            value={formState.aboutBody}
            maxLength={260}
            onChange={(e) => updateFormField('aboutBody', e.target.value)}
            placeholder="Describe your firm's expertise and client focus..."
            className={`${INPUT_CLASS} resize-y min-h-[78px] leading-relaxed`}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="highlights-heading" className="text-xs font-medium text-slate-700">
              Highlights Heading
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.highlightsHeading.length}/48
            </span>
          </div>
          <input
            id="highlights-heading"
            type="text"
            value={formState.highlightsHeading}
            maxLength={48}
            onChange={(e) => updateFormField('highlightsHeading', e.target.value)}
            placeholder="Smart Solutions for Every Business"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="highlights-intro" className="text-xs font-medium text-slate-700">
              Highlights Intro
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.highlightsIntro.length}/110
            </span>
          </div>
          <input
            id="highlights-intro"
            type="text"
            value={formState.highlightsIntro}
            maxLength={110}
            onChange={(e) => updateFormField('highlightsIntro', e.target.value)}
            placeholder="Customized consulting engagements..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-700 block">
            Key Highlights (3 Checkmarks)
          </span>
          {([0, 1, 2] as const).map((idx) => (
            <input
              key={`highlight-${idx}`}
              type="text"
              aria-label={`Highlight ${idx + 1}`}
              value={formState.highlights[idx]}
              maxLength={56}
              onChange={(e) => updateHighlight(idx, e.target.value)}
              placeholder={`Highlight ${idx + 1}`}
              className={INPUT_CLASS}
            />
          ))}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Core Services (4 Fixed Items) */}
      <section aria-labelledby="section-services" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-services" className="text-xs font-semibold text-slate-900">
            3. Core Services
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            4 items
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Select service slot to edit"
          className="grid grid-cols-4 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
        >
          {([0, 1, 2, 3] as const).map((idx) => {
            const isSelected = activeServiceIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveServiceIdx(idx)}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Service {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">Icon Style</span>
            <div
              role="group"
              aria-label={`Service ${activeServiceIdx + 1} icon`}
              className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80"
            >
              {SERVICE_ICON_OPTIONS.map((opt) => {
                const selected = activeService.icon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateService(activeServiceIdx, 'icon', opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      selected
                        ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="service-title" className="text-xs font-medium text-slate-700">
                Service {activeServiceIdx + 1} Title
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {activeService.title.length}/34
              </span>
            </div>
            <input
              id="service-title"
              type="text"
              value={activeService.title}
              maxLength={34}
              onChange={(e) => updateService(activeServiceIdx, 'title', e.target.value)}
              placeholder="Business Strategy"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="service-desc" className="text-xs font-medium text-slate-700">
                Service {activeServiceIdx + 1} Description
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {activeService.description.length}/120
              </span>
            </div>
            <textarea
              id="service-desc"
              rows={2}
              value={activeService.description}
              maxLength={120}
              onChange={(e) => updateService(activeServiceIdx, 'description', e.target.value)}
              placeholder="Concise summary of this consulting practice..."
              className={`${INPUT_CLASS} resize-y min-h-[62px] leading-relaxed`}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Contact & Scannable QR Code */}
      <section aria-labelledby="section-contact" className="space-y-3.5">
        <h2 id="section-contact" className="text-xs font-semibold text-slate-900">
          4. Contact &amp; QR Code
        </h2>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <label htmlFor="contact-cta" className="text-xs font-medium text-slate-700 block">
              Phone Label
            </label>
            <input
              id="contact-cta"
              type="text"
              value={formState.contactCta}
              maxLength={30}
              onChange={(e) => updateFormField('contactCta', e.target.value)}
              placeholder="Contact us today!"
              className={INPUT_CLASS}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="contact-phone" className="text-xs font-medium text-slate-700 block">
              Phone Number
            </label>
            <input
              id="contact-phone"
              type="text"
              value={formState.phone}
              maxLength={24}
              onChange={(e) => updateFormField('phone', e.target.value)}
              placeholder="(555) 234-8910"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-address" className="text-xs font-medium text-slate-700 block">
            Office Address
          </label>
          <input
            id="contact-address"
            type="text"
            value={formState.address}
            maxLength={56}
            onChange={(e) => updateFormField('address', e.target.value)}
            placeholder="450 Market Street, Suite 900"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-website" className="text-xs font-medium text-slate-700 block">
            Website URL (QR Code Target)
          </label>
          <input
            id="contact-website"
            type="text"
            value={formState.website}
            maxLength={64}
            onChange={(e) => updateFormField('website', e.target.value)}
            placeholder="www.northbridgeadvisory.com"
            className={INPUT_CLASS}
          />
          <p className="text-[11px] text-slate-500 leading-snug">
            Automatically encoded into the scannable vector QR code in the footer.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="text-xs font-medium text-slate-700 block">
            Email Address
          </label>
          <input
            id="contact-email"
            type="text"
            value={formState.email}
            maxLength={56}
            onChange={(e) => updateFormField('email', e.target.value)}
            placeholder="hello@northbridgeadvisory.com"
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <span className="text-xs font-medium text-slate-700 block">
              Show Scannable QR Code
            </span>
            <span className="text-[11px] text-slate-500 block">
              Pure vector QR box in the bottom-right footer
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={formState.showQrCode}
            aria-label="Show scannable QR code in footer"
            onClick={() => updateFormField('showQrCode', !formState.showQrCode)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              formState.showQrCode ? 'bg-slate-900' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                formState.showQrCode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 5. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            5. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 32–80 lb (120–220 gsm) matte or satin brochure paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so typography, curved dividers, and
          margins stay sharply proportioned on US Letter or A4 stock.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Test Your Scannable QR Code
          </strong>
          Every letter, icon, and QR module stays inside 36 pt safe margins—scan a test print with
          your phone camera before running a full batch.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Ink Saver vs. Color Handouts
          </strong>
          Use Ink Saver for quick monochrome office handouts, or switch to Emerald Teal, Executive
          Navy, or Charcoal Gold for client leave-behinds.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Consulting Firm Flyer Maker"
      toolSubtitle="Customize firm identity, services, highlights, QR & print themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <ConsultingFlyerCanvas
          data={formState}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
