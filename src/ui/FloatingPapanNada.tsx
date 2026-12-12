import React, { useEffect, useRef, useState } from 'react';
import { Delete, GripHorizontal, RotateCcw, X } from 'lucide-react';
import { EditorPreferences, Laras, NotationMode, SistemNada } from '../model/types';
import { FloatingPadState } from '../editor/storage';
import {
  getPlesedanFontChar,
  KENDHANG_STROKES,
  KOLOTOMIK_SYMBOLS,
  PENANDA_SYMBOLS,
  VOKAL_SYMBOLS,
} from '../notasi/kridhamardawa';
import { noteToKridhamardawaChar } from '../notasi/conversion';

export type FloatingLockedDuration = 'none' | 'J' | 'K' | 'L' | 'U2';

interface FloatingPapanNadaProps {
  laras: Laras;
  sistemNada?: SistemNada;
  modeInput: NotationMode;
  useNativeFont?: boolean;
  padState: FloatingPadState;
  onUpdatePadState: (patch: Partial<FloatingPadState>) => void;
  modeInputDurasi: EditorPreferences['modeInputDurasi'];
  onChangeModeInputDurasi: (mode: EditorPreferences['modeInputDurasi']) => void;
  lockedDuration: FloatingLockedDuration;
  onChangeLockedDuration: (dur: FloatingLockedDuration) => void;
  pendingModifiers: string[];
  pendingPlesedan: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null;
  waitingKempyung: boolean;
  onInsertNote: (derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7, oktaf: -2 | -1 | 0 | 1 | 2, oktafAlt7?: boolean) => void;
  onInsertSela: () => void;
  onInsertPerpanjangan: () => void;
  onToggleModifier: (mod: string) => void;
  onToggleKromatik?: (kind: 'naik' | 'turun' | 'pugar') => void;
  onToggleTitik?: () => void;
  onSetPlesedan: (deg: 1 | 2 | 3 | 4 | 5 | 6 | 7) => void;
  onStartKempyung: () => void;
  onInsertKendhang: (kode: string) => void;
  onInsertPenanda: (kode: string) => void;
  onShiftActiveOctave: (delta: -1 | 1) => void;
  onTransformSelection: (kind: 'retrograde' | 'invert' | 'augment' | 'diminish') => void;
  onSwapLayers12: () => void;
  onRespaceReset: () => void;
  onBackspace: () => void;
  onCancelPending: () => void;
  onClose: () => void;
}

const TABS: Array<{ id: FloatingPadState['tab']; label: string; fKey: string }> = [
  { id: 'nada', label: 'Nada', fKey: 'F7' },
  { id: 'kolotomik', label: 'Kolotomik', fKey: 'F8' },
  { id: 'kendhang', label: 'Kendhang', fKey: 'F9' },
  { id: 'penanda', label: 'Penanda', fKey: 'F10' },
  { id: 'vokal', label: 'Vokal', fKey: 'F11' },
  { id: 'transformasi', label: 'Ubah', fKey: 'F12' },
];

export function FloatingPapanNada({
  laras,
  sistemNada,
  modeInput,
  useNativeFont = false,
  padState,
  onUpdatePadState,
  modeInputDurasi,
  onChangeModeInputDurasi,
  lockedDuration,
  onChangeLockedDuration,
  pendingModifiers,
  pendingPlesedan,
  waitingKempyung,
  onInsertNote,
  onInsertSela,
  onInsertPerpanjangan,
  onToggleModifier,
  onToggleKromatik,
  onToggleTitik,
  onSetPlesedan,
  onStartKempyung,
  onInsertKendhang,
  onInsertPenanda,
  onShiftActiveOctave,
  onTransformSelection,
  onSwapLayers12,
  onRespaceReset,
  onBackspace,
  onCancelPending,
  onClose,
}: FloatingPapanNadaProps) {
  const isAngkaMode = modeInput === 'angka';
  const effectiveSistem = sistemNada ?? (isAngkaMode ? 'diatonis_umum' : laras);
  const disable4And7 =
    effectiveSistem === 'slendro' ||
    effectiveSistem === 'pentatonik_mayor' ||
    effectiveSistem === 'pentatonik_minor';
  const visibleTabs = isAngkaMode
    ? TABS.filter((t) => t.id === 'nada' || t.id === 'penanda' || t.id === 'transformasi')
    : TABS;
  const effectiveTab = visibleTabs.some((t) => t.id === padState.tab) ? padState.tab : 'nada';
  const dragOriginRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobileDock = viewport.w < 640;
  const clampedX = Math.max(8, Math.min(Math.max(8, viewport.w - 356), padState.x));
  const clampedY = Math.max(56, Math.min(Math.max(56, viewport.h - 280), padState.y));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobileDock) return;
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedX,
      origY: clampedY,
    };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current || isMobileDock) return;
    const dx = e.clientX - dragOriginRef.current.startX;
    const dy = e.clientY - dragOriginRef.current.startY;
    onUpdatePadState({
      x: Math.max(8, Math.min(window.innerWidth - 356, dragOriginRef.current.origX + dx)),
      y: Math.max(56, Math.min(window.innerHeight - 280, dragOriginRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragOriginRef.current = null;
    setDragging(false);
  };

  return (
    <div
      style={isMobileDock ? undefined : { left: clampedX, top: clampedY }}
      className={`no-print fixed z-40 rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-2xl text-xs ${
        isMobileDock
          ? 'inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] max-w-md mx-auto'
          : 'w-[348px]'
      } ${dragging ? 'select-none' : ''}`}
    >
      {/* Header Seret / Dock Sentuh */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`px-3.5 py-2.5 bg-[#EEF1F6] dark:bg-[#25211D] rounded-t-2xl border-b border-[#E2E6EE] dark:border-[#322D27] flex items-center justify-between ${
          isMobileDock ? '' : 'cursor-move'
        }`}
      >
        <div className="flex items-center gap-1.5 font-semibold text-[#18181B] dark:text-[#E2A875]">
          <GripHorizontal className="w-4 h-4 shrink-0" />
          <span>Papan Nada ({isAngkaMode ? 'Not Angka' : 'Kepatihan'})</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup papan nada mengambang"
          className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-lg hover:bg-black/10 dark:hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab F7 - F12 */}
      <div className="px-2 pt-2 flex items-center gap-1 overflow-x-auto border-b border-[#E2E6EE] dark:border-[#322D27]">
        {visibleTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onUpdatePadState({ tab: t.id })}
            className={`px-2.5 py-1.5 rounded-t text-[11px] border-b-2 whitespace-nowrap shrink-0 ${
              effectiveTab === t.id
                ? 'border-[#18181B] dark:border-[#E2A875] font-semibold text-[#18181B] dark:text-[#E2A875]'
                : 'border-transparent text-[#526075] dark:text-[#AEA598]'
            }`}
          >
            {t.label} <span className="hidden sm:inline opacity-60 text-[9px]">{t.fKey}</span>
          </button>
        ))}
      </div>

      <div className="p-3 space-y-2.5 max-h-[44dvh] sm:max-h-[360px] overflow-y-auto">
        {(pendingModifiers.length > 0 || (!isAngkaMode && (pendingPlesedan || waitingKempyung))) && (
          <div className="flex items-center justify-between rounded-xl bg-[#18181B]/10 px-2.5 py-1.5 text-[11px] text-[#18181B] dark:text-[#E2A875]">
            <span>
              {!isAngkaMode && waitingKempyung ? 'Pilih nada kempyung... ' : ''}
              {!isAngkaMode && pendingPlesedan ? `Plèsèdan ${pendingPlesedan} ` : ''}
              {pendingModifiers.join('+')}
            </span>
            <button type="button" onClick={onCancelPending} className="underline font-semibold">
              Batal
            </button>
          </div>
        )}

        {effectiveTab === 'nada' && (
          <>
            <div className="flex items-center justify-between gap-1 text-[10px]">
              <button
                type="button"
                onClick={() =>
                  onChangeModeInputDurasi(
                    modeInputDurasi === 'durasiSebelumNada'
                      ? 'nadaSebelumDurasi'
                      : 'durasiSebelumNada'
                  )
                }
                className="underline text-[#18181B] dark:text-[#E2A875] font-medium"
              >
                {modeInputDurasi === 'durasiSebelumNada' ? 'Mode: Durasi→Nada' : 'Mode: Nada→Durasi'}
              </button>
              <div className="flex gap-1">
                {(['none', 'J', 'K', 'L', 'U2'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onChangeLockedDuration(d)}
                    className={`min-h-[28px] px-2 py-0.5 rounded-lg border ${
                      lockedDuration === d
                        ? 'bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] border-[#18181B] dark:border-[#E2A875] font-semibold'
                        : 'border-[#E2E6EE] dark:border-[#322D27]'
                    }`}
                  >
                    {d === 'none' ? '1x' : d}
                  </button>
                ))}
              </div>
            </div>

            {([1, 0, -1] as const).map((oct) => (
              <div key={oct} className="grid grid-cols-7 gap-1.5">
                {([1, 2, 3, 4, 5, 6, 7] as const).map((deg) => {
                  const disabled = disable4And7 && (deg === 4 || deg === 7);
                  const kridhaChar = noteToKridhamardawaChar(deg, oct);
                  return (
                    <button
                      key={deg}
                      type="button"
                      disabled={disabled}
                      onClick={() => onInsertNote(deg, oct)}
                      className="min-h-[42px] sm:h-9 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] hover:border-[#18181B] dark:hover:border-[#E2A875] active:scale-95 font-bold disabled:opacity-30 flex flex-col items-center justify-center leading-none transition-transform"
                    >
                      {!isAngkaMode && useNativeFont ? (
                        <span className="font-kridhamardawa text-xl leading-none">
                          {kridhaChar}
                        </span>
                      ) : (
                        <>
                          {oct === 1 && <span className="text-[8px]">•</span>}
                          <span className="text-sm sm:text-xs">{deg}</span>
                          {oct === -1 && <span className="text-[8px]">•</span>}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={onInsertSela}
                className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] font-semibold"
              >
                {isAngkaMode ? '0 Diam' : '. Sela'}
              </button>
              <button
                type="button"
                onClick={onInsertPerpanjangan}
                className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] font-semibold"
              >
                - Tarik
              </button>
              {isAngkaMode ? (
                onToggleTitik ? (
                  <button
                    type="button"
                    onClick={onToggleTitik}
                    className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] font-semibold"
                  >
                    . Titik
                  </button>
                ) : (
                  <div />
                )
              ) : (
                <button
                  type="button"
                  onClick={onStartKempyung}
                  className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] font-semibold"
                >
                  / Kmpy
                </button>
              )}
              <button
                type="button"
                onClick={onBackspace}
                className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] inline-flex items-center justify-center"
                title="Hapus"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>

            {isAngkaMode && onToggleKromatik && (
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleKromatik('naik')}
                  className="min-h-[36px] py-1 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold"
                >
                  / Naik (+½)
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('turun')}
                  className="min-h-[36px] py-1 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold"
                >
                  \ Turun (-½)
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('pugar')}
                  className="min-h-[36px] py-1 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold"
                >
                  ♮ Pugar (n)
                </button>
              </div>
            )}

            {!isAngkaMode && (
              <div className="grid grid-cols-7 gap-1">
                {([1, 2, 3, 4, 5, 6, 7] as const).map((deg) => {
                  const plesedanGlyph = getPlesedanFontChar(deg);
                  return (
                    <button
                      key={deg}
                      type="button"
                      disabled={disable4And7 && (deg === 4 || deg === 7)}
                      onClick={() => onSetPlesedan(deg)}
                      className="min-h-[32px] py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[10px] disabled:opacity-30 flex items-center justify-center"
                    >
                      {useNativeFont && plesedanGlyph ? (
                        <span className="font-kridhamardawa text-sm leading-none">
                          {plesedanGlyph}
                        </span>
                      ) : (
                        `^${deg}`
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {effectiveTab === 'kolotomik' && !isAngkaMode && (
          <div className="grid grid-cols-2 gap-1.5">
            {KOLOTOMIK_SYMBOLS.map((s) => (
              <button
                key={s.kode}
                type="button"
                onClick={() => onToggleModifier(s.kode)}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] flex items-center justify-between gap-1"
              >
                <span className="truncate">{s.label}</span>
                <span
                  className={
                    useNativeFont
                      ? 'font-kridhamardawa text-base leading-none shrink-0'
                      : 'font-mono-tabular opacity-70'
                  }
                >
                  {s.karakterFont}
                </span>
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'kendhang' && !isAngkaMode && (
          <div className="grid grid-cols-3 gap-1.5">
            {KENDHANG_STROKES.map((k) => (
              <button
                key={k.kode}
                type="button"
                onClick={() => onInsertKendhang(k.kode)}
                title={k.label}
                className="min-h-[40px] px-2 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold flex items-center justify-between gap-1"
              >
                <span className="truncate">{k.kode}</span>
                {useNativeFont && (
                  <span className="font-kridhamardawa text-base leading-none shrink-0">
                    {k.karakterFont}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'penanda' && (
          <div className="grid grid-cols-2 gap-1.5">
            {PENANDA_SYMBOLS.map((p) => (
              <button
                key={p.kode}
                type="button"
                onClick={() => onInsertPenanda(p.kode)}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] flex items-center justify-between gap-1"
              >
                <span className="truncate">{p.label}</span>
                <span
                  className={
                    !isAngkaMode && useNativeFont
                      ? 'font-kridhamardawa text-base leading-none shrink-0'
                      : 'font-mono-tabular'
                  }
                >
                  {p.karakterFont}
                </span>
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'vokal' && !isAngkaMode && (
          <div className="grid grid-cols-2 gap-1.5">
            {VOKAL_SYMBOLS.map((v) => (
              <button
                key={v.kode}
                type="button"
                onClick={() => onToggleModifier(v.kode)}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] flex items-center justify-between gap-1"
              >
                <span className="truncate">{v.label}</span>
                <span
                  className={
                    useNativeFont
                      ? 'font-kridhamardawa text-base leading-none shrink-0'
                      : 'font-mono-tabular opacity-70'
                  }
                >
                  {v.karakterFont}
                </span>
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'transformasi' && (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onShiftActiveOctave(1)}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
            >
              Oktaf +1
            </button>
            <button
              type="button"
              onClick={() => onShiftActiveOctave(-1)}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
            >
              Oktaf -1
            </button>
            <button
              type="button"
              onClick={() => onTransformSelection('retrograde')}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
            >
              Retrograde
            </button>
            <button
              type="button"
              onClick={() => onTransformSelection('invert')}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
            >
              Inversi
            </button>
            <button
              type="button"
              onClick={onSwapLayers12}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
            >
              Tukar L1↔L2
            </button>
            <button
              type="button"
              onClick={onRespaceReset}
              className="min-h-[40px] py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] inline-flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Posisi</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
