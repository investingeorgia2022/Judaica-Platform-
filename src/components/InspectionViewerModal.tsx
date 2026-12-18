import { useEffect, useRef, useState } from 'react';
import {
  Box,
  Camera,
  Eye,
  Glasses,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { MarketItem, MediaAsset } from '../types';
import { BespokeCraftSvg, ResolvedAssetImage } from './ArtworkRenderer';

interface InspectionViewerModalProps {
  t: TranslationDict;
  item: MarketItem | null;
  mediaAssets: MediaAsset[];
  onClose: () => void;
}

type InspectMode = 'loupe' | '3d' | 'ar' | 'vr';
type OpticalFilter = 'daylight' | 'ink' | 'backlight';

export function InspectionViewerModal({
  t,
  item,
  mediaAssets,
  onClose,
}: InspectionViewerModalProps) {
  const [mode, setMode] = useState<InspectMode>('loupe');
  const [filter, setFilter] = useState<OpticalFilter>('daylight');
  const [zoom, setZoom] = useState<number>(1.4);
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pointerPct, setPointerPct] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  // 3D Tilt state
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 6, ry: -10 });
  const [isTilting, setIsTilting] = useState(false);
  const tiltOriginRef = useRef<{ x: number; y: number; rx: number; ry: number }>({
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
  });

  // AR & VR device checks
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [arCameraActive, setArCameraActive] = useState(false);
  const [arError, setArError] = useState(false);
  const [vrSupported, setVrSupported] = useState<boolean | null>(null);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  useEffect(() => {
    if (mode !== 'ar' && streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
      setArCameraActive(false);
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mode !== 'vr') return;
    let active = true;
    const nav = navigator as Navigator & {
      xr?: { isSessionSupported?: (sessionMode: string) => Promise<boolean> };
    };
    if (nav.xr && typeof nav.xr.isSessionSupported === 'function') {
      nav.xr
        .isSessionSupported('immersive-vr')
        .then((ok) => {
          if (active) setVrSupported(Boolean(ok));
        })
        .catch(() => {
          if (active) setVrSupported(false);
        });
    } else {
      setVrSupported(false);
    }
    return () => {
      active = false;
    };
  }, [mode]);

  if (!item) return null;

  const itemAssets = mediaAssets.filter((a) => item.mediaAssetIds.includes(a.id));
  const primaryAsset = itemAssets.find((a) => a.isPrimary) ?? itemAssets[0];

  const cssFilter =
    filter === 'ink'
      ? 'contrast(1.65) grayscale(0.25) brightness(0.96)'
      : filter === 'backlight'
        ? 'sepia(0.32) brightness(1.18) contrast(1.22)'
        : 'none';

  async function enableArCamera() {
    setArError(false);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setArError(true);
      setArCameraActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setArCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setArError(true);
      setArCameraActive(false);
    }
  }

  const currentItem = item;

  function renderVisualSubject(extraClass = '') {
    return (
      <ResolvedAssetImage
        asset={primaryAsset}
        alt={currentItem.title}
        className={`h-full w-full object-contain ${extraClass}`}
        fallback={<BespokeCraftSvg item={currentItem} />}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.inspectModalTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-code text-slate-400" dir="ltr">
                {item.id}
              </span>
            </div>
            <h3 className="truncate text-base font-bold text-white">{item.title}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label={t.close}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/70 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'loupe', label: t.inspectModeLoupe, icon: Search },
                { id: '3d', label: t.inspectMode3D, icon: Box },
                { id: 'ar', label: t.inspectModeAR, icon: Camera },
                { id: 'vr', label: t.inspectModeVR, icon: Glasses },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {mode === 'loupe' && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 p-1">
                {(
                  [
                    { id: 'daylight', label: t.inspectFilterDaylight },
                    { id: 'ink', label: t.inspectFilterInk },
                    { id: 'backlight', label: t.inspectFilterBacklight },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      filter === f.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-950 px-2 py-1 text-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  className="rounded p-1 text-slate-300 hover:bg-slate-800"
                  title="Zoom out"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[3.5rem] text-center font-mono-code tabular-nums" dir="ltr">
                  {zoom.toFixed(1)}x
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(4, Number((z + 0.5).toFixed(1))))}
                  className="rounded p-1 text-slate-300 hover:bg-slate-800"
                  title="Zoom in"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1.4);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                  title="Reset view"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLoupeEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium ${
                  loupeEnabled
                    ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                    : 'border-slate-700 bg-slate-950 text-slate-400'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Loupe</span>
              </button>
            </div>
          )}
        </div>

        {/* Interactive Stage */}
        <div className="relative flex-1 overflow-hidden bg-slate-950 p-4 sm:p-6">
          {mode === 'loupe' && (
            <div
              className="relative mx-auto flex h-[380px] w-full max-w-3xl cursor-grab select-none items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 active:cursor-grabbing"
              onPointerDown={(e) => {
                setIsPanning(true);
                panOriginRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
              }}
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pctX = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
                const pctY = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
                setPointerPct({ x: pctX, y: pctY });
                if (!isPanning) return;
                setPan({
                  x: panOriginRef.current.panX + (e.clientX - panOriginRef.current.x),
                  y: panOriginRef.current.panY + (e.clientY - panOriginRef.current.y),
                });
              }}
              onPointerUp={() => setIsPanning(false)}
              onPointerLeave={() => setIsPanning(false)}
            >
              <div
                className="h-full w-full transition-transform duration-75"
                style={{
                  filter: cssFilter,
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                {renderVisualSubject()}
              </div>

              {/* Precision Magnifier Loupe */}
              {loupeEnabled && (
                <div
                  className="pointer-events-none absolute h-32 w-32 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-2 border-amber-300/90 bg-slate-950 shadow-[0_0_25px_rgba(251,191,36,0.35)]"
                  style={{ left: `${pointerPct.x}%`, top: `${pointerPct.y}%` }}
                >
                  <div
                    className="h-full w-full"
                    style={{
                      filter: cssFilter,
                      transform: `scale(${Math.min(4.5, zoom + 1.4)})`,
                      transformOrigin: `${pointerPct.x}% ${pointerPct.y}%`,
                    }}
                  >
                    {renderVisualSubject()}
                  </div>
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-4 w-4 rounded-full border border-amber-300/60" />
                  </div>
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 start-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[11px] font-mono-code text-slate-300" dir="ltr">
                {t.inspectZoomLabel}: {zoom.toFixed(1)}x · {item.dimensions}
              </div>
            </div>
          )}

          {mode === '3d' && (
            <div
              className="mx-auto flex h-[380px] w-full max-w-3xl cursor-grab select-none flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-6 active:cursor-grabbing"
              style={{ perspective: '950px' }}
              onPointerDown={(e) => {
                setIsTilting(true);
                tiltOriginRef.current = { x: e.clientX, y: e.clientY, rx: tilt.rx, ry: tilt.ry };
              }}
              onPointerMove={(e) => {
                if (!isTilting) return;
                const dx = e.clientX - tiltOriginRef.current.x;
                const dy = e.clientY - tiltOriginRef.current.y;
                setTilt({
                  rx: Math.max(-35, Math.min(35, tiltOriginRef.current.rx - dy * 0.2)),
                  ry: Math.max(-45, Math.min(45, tiltOriginRef.current.ry + dx * 0.25)),
                });
              }}
              onPointerUp={() => setIsTilting(false)}
              onPointerLeave={() => setIsTilting(false)}
            >
              <div
                className="relative h-64 w-80 overflow-hidden rounded-2xl border border-amber-400/40 bg-slate-900 shadow-[0_30px_70px_rgba(0,0,0,0.75)] transition-transform duration-75 sm:w-96"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {renderVisualSubject()}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `linear-gradient(${120 + tilt.ry * 2}deg, rgba(255,255,255,0.14) 0%, transparent 45%, rgba(251,191,36,0.08) 100%)`,
                  }}
                />
              </div>

              <div className="mt-4 flex items-center gap-3 text-xs text-slate-300">
                <span className="font-mono-code" dir="ltr">
                  RX {tilt.rx.toFixed(0)}° · RY {tilt.ry.toFixed(0)}°
                </span>
                <button
                  type="button"
                  onClick={() => setTilt({ rx: 6, ry: -10 })}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs hover:bg-slate-800"
                >
                  Reset 3D
                </button>
              </div>
            </div>
          )}

          {mode === 'ar' && (
            <div className="mx-auto flex h-[380px] w-full max-w-3xl flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
              <div className="relative flex-1 overflow-hidden">
                {arCameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 35%, rgba(49,46,129,0.45), rgba(15,23,42,0.96) 75%)',
                    }}
                  >
                    {/* Simulated Architectural Surface Grid */}
                    <div
                      className="h-full w-full opacity-25"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(148,163,184,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.3) 1px, transparent 1px)',
                        backgroundSize: '36px 36px',
                      }}
                    />
                  </div>
                )}

                {/* Scaled Placement Overlay Guide */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6">
                  <div className="relative h-48 w-64 overflow-hidden rounded-2xl border-2 border-dashed border-amber-300/80 bg-slate-950/60 p-2 shadow-2xl backdrop-blur-[1px]">
                    {renderVisualSubject()}
                  </div>
                  <div className="mt-2 rounded-lg bg-slate-950/85 px-3 py-1 font-mono-code text-xs text-amber-300" dir="ltr">
                    {item.dimensions}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950 px-4 py-2.5 text-xs">
                <span className="text-slate-300">
                  {arCameraActive
                    ? t.inspectArActiveMsg
                    : arError
                      ? t.inspectArFallbackMsg
                      : t.inspectArFallbackMsg}
                </span>
                {!arCameraActive && (
                  <button
                    type="button"
                    onClick={() => void enableArCamera()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Enable Camera AR</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {mode === 'vr' && (
            <div className="mx-auto flex h-[380px] w-full max-w-3xl flex-col justify-between overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
              <div className="grid flex-1 grid-cols-2 gap-2 p-4">
                {(['LEFT EYE · 0°', 'RIGHT EYE · +2.4°'] as const).map((eyeLabel, idx) => (
                  <div
                    key={eyeLabel}
                    className="relative flex items-center justify-center overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 p-3"
                  >
                    <div
                      className="h-52 w-full overflow-hidden rounded-xl"
                      style={{
                        transform: idx === 0 ? 'translateX(3px)' : 'translateX(-3px)',
                      }}
                    >
                      {renderVisualSubject()}
                    </div>
                    <span className="absolute bottom-2.5 start-3 font-mono-code text-[10px] text-slate-400" dir="ltr">
                      {eyeLabel}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-slate-300">
                {vrSupported ? t.inspectVrReadyMsg : t.inspectVrFallbackMsg}
              </div>
            </div>
          )}
        </div>

        {/* Specimen Caption Footer */}
        <div className="border-t border-slate-800 bg-slate-900/90 px-5 py-3 text-xs text-slate-400">
          {primaryAsset
            ? `${primaryAsset.caption || item.title} · SHA-256 ${primaryAsset.sha256.slice(0, 14)}...`
            : t.inspectSpecimenCaption}
        </div>
      </div>
    </div>
  );
}
