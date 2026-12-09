import React, { useMemo, useRef } from 'react';
import {
  Copy,
  CornerDownLeft,
  FilePlus2,
  Minus,
  Plus,
  Scissors,
  Trash2,
} from 'lucide-react';
import {
  Cell,
  CellAddress,
  CustomAnchorRole,
  CustomNotationPack,
  DeskTexture,
  Gatra,
  InstrumentTrack,
  InstrumentType,
  LayerNumber,
  Score,
  TimeSignatureSpec,
  Token,
} from '../model/types';
import { getEffectiveSistemNada, isTwoRowInstrument } from '../model/migration';
import {
  formatTimeSignatureLabel,
  getBeatGroupRanges,
  getExpectedCellCount,
  resolveEffectiveTimeSignature,
} from '../model/timeSignature';
import { countGatraBeats } from '../model/validation';
import { resolveCustomGlyph } from '../notasi/customNotation';
import { tokenToAngkaText, tokenToKridhamardawaRaw } from '../notasi/conversion';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { INSTRUMENT_CATALOG, isRebabInstrument, isVocalInstrument } from '../notasi/midiInstruments';

export type CanvasViewMode = 'page' | 'continuous' | 'panorama' | 'parts';

export const INSTRUMENT_LABELS: Record<InstrumentType, string> = Object.fromEntries(
  INSTRUMENT_CATALOG.map((entry) => [entry.id, entry.label])
) as Record<InstrumentType, string>;

interface ScoreCanvasProps {
  score: Score;
  customPacks?: CustomNotationPack[];
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  layerFilter: 'all' | LayerNumber;
  hideEmptyTracks: boolean;
  customPartOrder: InstrumentType[];
  pengingatLarasBaris: boolean;
  selectionAnchor: CellAddress | null;
  explicitSelection: CellAddress[];
  playingAddress: CellAddress | null;
  zoomPercent: number;
  viewMode: CanvasViewMode;
  extractInstrumentFilter: InstrumentType | 'all';
  useNativeFont: boolean;
  enableSs01: boolean;
  istirahatPanjangOtomatis: boolean;
  deskTexture: DeskTexture;
  showHandles: boolean;
  readOnly: boolean;
  onSelectCell: (addr: CellAddress, extend?: boolean) => void;
  onUpdateLirik: (addr: CellAddress, lirik: string) => void;
  onUpdateCellAkor?: (addr: CellAddress, akor: string) => void;
  onUpdateJariRebab: (addr: CellAddress, jari: '' | 'a' | 'b' | 'c' | 'd') => void;
  onUpdateNamaTabuhan: (
    bagianIdx: number,
    instrumenIdx: number,
    gatraIdx: number,
    nama: string
  ) => void;
  onToggleBreak: (
    bagianIdx: number,
    instrumenIdx: number,
    gatraIdx: number,
    kind: 'system' | 'page'
  ) => void;
  onAddGatra: (bagianIdx: number, instrumenIdx: number) => void;
  onDuplicateGatra: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onRemoveGatra: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onAddCellInGatra?: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onRemoveCellInGatra?: (bagianIdx: number, instrumenIdx: number, gatraIdx: number) => void;
  onRemoveInstrument: (bagianIdx: number, instrumenIdx: number) => void;
  onRemoveSection: (bagianIdx: number) => void;
  onAddSection: (label?: string) => void;
  onUpdateSectionLabel: (bagianIdx: number, label: string) => void;
  onUpdateInstrumentLabel: (bagianIdx: number, instrumenIdx: number, label: string) => void;
  onOpenHeaderModal: () => void;
  onOpenBiramaModal?: (
    scope?: 'score' | 'section' | 'gatra',
    bagianIdx?: number,
    gatraIdx?: number
  ) => void;
}

const KOLOTOMIK_BADGES: Record<string, string> = {
  N: '⌒',
  P: '▽',
  G: '◯',
  '=': '≍',
  '-': 'ˉ',
  S0: ')',
  S9: '(',
  SG: '◎',
  SJ: '+',
};

function isGatraEmptyOrRest(g: Gatra): boolean {
  return g.sel.every((c) => {
    const t = c.lapisan?.[1];
    return !t || (t.tipe === 'sela' && (!t.mod || t.mod.length === 0));
  });
}

function isTrackCompletelyEmpty(ins: InstrumentTrack): boolean {
  return ins.gatra.every((g) =>
    g.sel.every((c) => !c.lapisan?.[1] && !c.lapisan?.[2] && !c.lirik && !c.simbolAkor)
  );
}

function getSubdivisionBeamLevel(token: Token | null | undefined): 0 | 1 | 2 | 3 {
  if (!token) return 0;
  if (token.tipe !== 'nada' && token.tipe !== 'sela' && token.tipe !== 'perpanjangan') return 0;
  const mods = token.mod ?? [];
  if (mods.includes('L')) return 3;
  if (mods.includes('K') || mods.includes('U2')) return 2;
  if (mods.includes('J') || mods.includes('X')) return 1;
  return 0;
}

function getAnchorPositionClass(anchor: CustomAnchorRole): string {
  switch (anchor) {
    case 'top_center':
      return '-top-2.5 left-1/2 -translate-x-1/2';
    case 'top_left':
      return '-top-2 -left-2';
    case 'top_right':
      return '-top-2 -right-2';
    case 'bottom_center':
      return '-bottom-2.5 left-1/2 -translate-x-1/2';
    case 'bottom_left':
      return '-bottom-2 -left-2';
    case 'bottom_right':
      return '-bottom-2 -right-2';
    case 'extender':
      return '-bottom-1.5 inset-x-0 mx-auto';
    case 'overlay':
    case 'notehead':
    default:
      return 'inset-0 m-auto';
  }
}

function CustomSvgGlyphView({
  svgPath,
  strokeWidth,
  sizeClass = 'w-4 h-4',
}: {
  svgPath: string;
  strokeWidth?: number;
  sizeClass?: string;
}) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      className={`${sizeClass} pointer-events-none shrink-0`}
      aria-hidden="true"
    >
      <path
        d={svgPath}
        fill={strokeWidth && strokeWidth > 0 ? 'none' : 'currentColor'}
        stroke={strokeWidth && strokeWidth > 0 ? 'currentColor' : 'none'}
        strokeWidth={strokeWidth ?? 0}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TokenRender({
  token,
  mode,
  score,
  customPacks,
  useNativeFont,
  enableSs01,
  supressIndividualUnderline = false,
}: {
  token: Token | null | undefined;
  mode: 'angka' | 'kepatihan';
  score: Score;
  customPacks: CustomNotationPack[];
  useNativeFont: boolean;
  enableSs01: boolean;
  supressIndividualUnderline?: boolean;
}) {
  if (!token) {
    return <span className="text-[#B5AB9C] dark:text-[#6B6257] select-none">·</span>;
  }

  const resolvedCustomGlyph = token.customGlyph
    ? resolveCustomGlyph(token.customGlyph, customPacks, score)
    : null;

  // Token murni berjenis kustom (.npack)
  if (token.tipe === 'kustom') {
    return (
      <span
        className={`relative inline-flex items-center justify-center leading-none ${
          token.ditandaiMerah ? 'text-[#A3271B] dark:text-[#F08A80]' : ''
        }`}
        title={resolvedCustomGlyph?.nama ?? token.kode ?? 'Simbol Kustom'}
      >
        {resolvedCustomGlyph ? (
          <CustomSvgGlyphView
            svgPath={resolvedCustomGlyph.svgPath}
            strokeWidth={resolvedCustomGlyph.strokeWidth}
            sizeClass="w-5 h-5"
          />
        ) : (
          <span className="text-[16px] font-bold">{token.kode ?? '◆'}</span>
        )}
      </span>
    );
  }

  if (mode === 'angka') {
    const mods = token.mod ?? [];
    const hasUnder1 = !supressIndividualUnderline && (mods.includes('J') || mods.includes('X'));
    const hasUnder2 =
      !supressIndividualUnderline && (mods.includes('U2') || mods.includes('K') || mods.includes('L'));
    const kolLabels = mods
      .filter((m) => ['N', 'P', 'G', '=', '-', 'S0', 'S9', 'SG', 'SJ'].includes(m))
      .map((m) => (m === 'N' ? 'Kn' : m === 'P' ? 'Kp' : m === '=' ? 'Kt' : m === '-' ? 'Km' : 'G'));

    return (
      <span
        className={`relative inline-flex flex-col items-center leading-none ${
          token.ditandaiMerah ? 'text-[#A3271B] dark:text-[#F08A80] font-bold' : ''
        }`}
      >
        {kolLabels.length > 0 && (
          <span className="text-[9px] font-mono-tabular text-[#7A4A2B] dark:text-[#E2A875] -mb-0.5">
            {kolLabels.join('')}
          </span>
        )}
        <span
          className={`relative inline-flex items-center justify-center text-[18px] font-medium px-0.5 ${
            hasUnder2
              ? 'underline decoration-double underline-offset-4'
              : hasUnder1
              ? 'underline underline-offset-4'
              : ''
          }`}
        >
          {tokenToAngkaText(token)}
          {token.kromatik && (
            <svg
              viewBox="0 0 24 24"
              className="absolute inset-0 w-full h-full pointer-events-none text-[#1F1B16] dark:text-[#F3EFE8]"
              aria-hidden="true"
            >
              {token.kromatik === 'naik' ? (
                <line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              ) : (
                <line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              )}
            </svg>
          )}
        </span>
        {resolvedCustomGlyph && (
          <span className={`absolute ${getAnchorPositionClass(resolvedCustomGlyph.anchor)}`}>
            <CustomSvgGlyphView
              svgPath={resolvedCustomGlyph.svgPath}
              strokeWidth={resolvedCustomGlyph.strokeWidth}
              sizeClass="w-3.5 h-3.5"
            />
          </span>
        )}
      </span>
    );
  }

  // Mode Kepatihan
  const raw = tokenToKridhamardawaRaw(token);
  const mods = token.mod ?? [];
  const hasHarga = mods.includes('J') || mods.includes('K') || mods.includes('L');
  const hasKempyung = Boolean(token.kempyungPasangan);

  if (useNativeFont) {
    const featureClasses = [
      'relative font-kridhamardawa text-[24px]',
      hasHarga ? 'kridhamardawa-liga' : '',
      hasKempyung ? 'kridhamardawa-ss02' : '',
      enableSs01 ? 'kridhamardawa-ss01' : '',
      token.ditandaiMerah ? 'text-[#A3271B] dark:text-[#F08A80]' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span
        className={featureClasses}
        style={{
          transform:
            token.offsetX || token.offsetY
              ? `translate(${token.offsetX ?? 0}px, ${token.offsetY ?? 0}px)`
              : undefined,
        }}
        data-raw-token={raw}
      >
        {raw}
        {token.plesedan && <span className="plesedan-sup">{token.plesedan}</span>}
        {resolvedCustomGlyph && (
          <span className={`absolute ${getAnchorPositionClass(resolvedCustomGlyph.anchor)}`}>
            <CustomSvgGlyphView
              svgPath={resolvedCustomGlyph.svgPath}
              strokeWidth={resolvedCustomGlyph.strokeWidth}
              sizeClass="w-3.5 h-3.5"
            />
          </span>
        )}
      </span>
    );
  }

  // Fallback tipografi bersih sebelum berkas .ttf Kridhamardawa diunggah
  const kolMarks = mods.filter((m) => KOLOTOMIK_BADGES[m]);
  const hargaLine = mods.includes('L') ? 3 : mods.includes('K') ? 2 : mods.includes('J') ? 1 : 0;

  return (
    <span
      className={`relative inline-flex flex-col items-center justify-center leading-none ${
        token.ditandaiMerah ? 'text-[#A3271B] dark:text-[#F08A80] font-bold' : ''
      }`}
      data-raw-token={raw}
    >
      {kolMarks.length > 0 && (
        <span className="text-[10px] font-semibold text-[#7A4A2B] dark:text-[#E2A875] -mb-0.5">
          {kolMarks.map((m) => KOLOTOMIK_BADGES[m]).join('')}
          {token.plesedan ? (
            <span className="plesedan-sup">{token.plesedan}</span>
          ) : null}
        </span>
      )}
      {hargaLine > 0 && (
        <span className="w-full flex flex-col gap-[1.5px] mb-0.5">
          {Array.from({ length: hargaLine }).map((_, idx) => (
            <span
              key={idx}
              className="block h-[1.5px] w-full bg-current opacity-85"
            />
          ))}
        </span>
      )}
      <span className="relative text-[19px] font-semibold tracking-tight px-0.5">
        {token.tipe === 'sela'
          ? '•'
          : token.tipe === 'penanda'
          ? token.kode === 'F'
            ? 'swk'
            : token.kode === 'ULANG-BUKA'
            ? '['
            : token.kode === 'ULANG-TUTUP'
            ? ']'
            : token.kode === 'MENUJU'
            ? '⇒'
            : token.kode === 'ALT'
            ? '⇘'
            : token.kode
          : tokenToAngkaText(token)}
        {token.kromatik && (
          <svg
            viewBox="0 0 24 24"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {token.kromatik === 'naik' ? (
              <line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            ) : (
              <line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
            )}
          </svg>
        )}
      </span>
      {resolvedCustomGlyph && (
        <span className={`absolute ${getAnchorPositionClass(resolvedCustomGlyph.anchor)}`}>
          <CustomSvgGlyphView
            svgPath={resolvedCustomGlyph.svgPath}
            strokeWidth={resolvedCustomGlyph.strokeWidth}
            sizeClass="w-3.5 h-3.5"
          />
        </span>
      )}
    </span>
  );
}

/**
 * Menggambar garis bendera berkesinambungan (Continuous Beaming SVG) untuk Not Angka
 * mengikuti pengelompokan ketukan pada TimeSignatureSpec.
 */
function AngkaContinuousBeamBar({
  cells,
  timeSpec,
  layer = 1,
}: {
  cells: Cell[];
  timeSpec: TimeSignatureSpec;
  layer?: LayerNumber;
}) {
  const levels = cells.map((c) => getSubdivisionBeamLevel(c.lapisan?.[layer]));
  const maxLevel = Math.max(0, ...levels);
  if (maxLevel === 0) return null;

  const groups = getBeatGroupRanges(timeSpec, cells.length);
  const cellW = 100;
  const totalW = Math.max(1, cells.length) * cellW;

  const lines: Array<{ key: string; x1: number; x2: number; y: number }> = [];

  groups.forEach(({ start: gStart, end: gEnd }, grpIdx) => {
    for (let lvl = 1; lvl <= 3; lvl += 1) {
      let runStart = -1;
      for (let i = gStart; i <= gEnd; i += 1) {
        const hasLvl = (levels[i] ?? 0) >= lvl;
        if (hasLvl && runStart === -1) {
          runStart = i;
        }
        const isEnd = !hasLvl || i === gEnd;
        if (runStart !== -1 && isEnd) {
          const runEnd = hasLvl && i === gEnd ? i : i - 1;
          const x1 = runStart * cellW + 18;
          const x2 = runEnd * cellW + cellW - 18;
          lines.push({
            key: `g${grpIdx}-l${lvl}-${runStart}-${runEnd}`,
            x1,
            x2: Math.max(x1 + 26, x2),
            y: 3 + (lvl - 1) * 3.5,
          });
          runStart = -1;
        }
      }
    }
  });

  if (lines.length === 0) return null;

  return (
    <svg
      viewBox={`0 0 ${totalW} 13`}
      preserveAspectRatio="none"
      className="w-full h-[11px] mb-0.5 text-[#1F1B16] dark:text-[#F3EFE8] pointer-events-none"
      aria-hidden="true"
    >
      {lines.map((ln) => (
        <line
          key={ln.key}
          x1={ln.x1}
          y1={ln.y}
          x2={ln.x2}
          y2={ln.y}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

export const ScoreCanvas: React.FC<ScoreCanvasProps> = ({
  score,
  customPacks = [],
  activeCell,
  activeLayer,
  layerFilter,
  hideEmptyTracks,
  customPartOrder,
  pengingatLarasBaris,
  selectionAnchor,
  explicitSelection,
  playingAddress,
  zoomPercent,
  viewMode,
  extractInstrumentFilter,
  useNativeFont,
  enableSs01,
  istirahatPanjangOtomatis,
  deskTexture,
  showHandles,
  readOnly,
  onSelectCell,
  onUpdateLirik,
  onUpdateCellAkor,
  onUpdateJariRebab,
  onUpdateNamaTabuhan,
  onToggleBreak,
  onAddGatra,
  onDuplicateGatra,
  onRemoveGatra,
  onAddCellInGatra,
  onRemoveCellInGatra,
  onRemoveInstrument,
  onRemoveSection,
  onAddSection,
  onUpdateSectionLabel,
  onUpdateInstrumentLabel,
  onOpenHeaderModal,
  onOpenBiramaModal,
}) => {
  const lyricInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());

  const deskBgClass =
    deskTexture === 'kayu'
      ? 'bg-[#EAE0D0] dark:bg-[#17130F]'
      : deskTexture === 'kertas'
      ? 'bg-[#F5F2EB] dark:bg-[#141210]'
      : deskTexture === 'gelap'
      ? 'bg-[#211D19] dark:bg-[#0D0C0A]'
      : 'bg-[#ECE7DF] dark:bg-[#11100E]';

  const explicitSet = useMemo(
    () =>
      new Set(
        explicitSelection.map(
          (a) => `${a.bagianIdx}:${a.instrumenIdx}:${a.gatraIdx}:${a.selIdx}:${a.barisTangan ?? 'kanan'}`
        )
      ),
    [explicitSelection]
  );

  // Offset sel kumulatif per gatra untuk seleksi lintas gatra berketukan variabel
  const getLinearCellIndex = (ins: InstrumentTrack, gatraIdx: number, selIdx: number): number => {
    let offset = 0;
    for (let i = 0; i < gatraIdx && i < ins.gatra.length; i += 1) {
      offset += ins.gatra[i]?.sel.length ?? 4;
    }
    return offset + selIdx;
  };

  const isCellSelected = (ins: InstrumentTrack, addr: CellAddress): boolean => {
    const key = `${addr.bagianIdx}:${addr.instrumenIdx}:${addr.gatraIdx}:${addr.selIdx}:${addr.barisTangan ?? 'kanan'}`;
    if (explicitSet.has(key)) return true;
    if (
      selectionAnchor &&
      selectionAnchor.bagianIdx === addr.bagianIdx &&
      selectionAnchor.instrumenIdx === addr.instrumenIdx &&
      (selectionAnchor.barisTangan ?? 'kanan') === (addr.barisTangan ?? 'kanan')
    ) {
      const aLin = getLinearCellIndex(ins, selectionAnchor.gatraIdx, selectionAnchor.selIdx);
      const bLin = getLinearCellIndex(ins, activeCell.gatraIdx, activeCell.selIdx);
      const curLin = getLinearCellIndex(ins, addr.gatraIdx, addr.selIdx);
      const lo = Math.min(aLin, bLin);
      const hi = Math.max(aLin, bLin);
      return curLin >= lo && curLin <= hi;
    }
    return false;
  };

  const isCellActive = (addr: CellAddress): boolean =>
    addr.bagianIdx === activeCell.bagianIdx &&
    addr.instrumenIdx === activeCell.instrumenIdx &&
    addr.gatraIdx === activeCell.gatraIdx &&
    addr.selIdx === activeCell.selIdx &&
    (addr.barisTangan ?? 'kanan') === (activeCell.barisTangan ?? 'kanan');

  const isCellPlaying = (addr: CellAddress): boolean =>
    Boolean(
      playingAddress &&
        addr.bagianIdx === playingAddress.bagianIdx &&
        addr.instrumenIdx === playingAddress.instrumenIdx &&
        addr.gatraIdx === playingAddress.gatraIdx &&
        addr.selIdx === playingAddress.selIdx
    );

  const perBaris = Math.max(1, score.gatraPerBaris || 4);
  const layersToDisplay: LayerNumber[] =
    layerFilter === 'all' ? [1, 2, 3, 4] : [layerFilter];

  const sheetWidthClass =
    viewMode === 'panorama'
      ? 'min-w-max max-w-none'
      : score.orientasi === 'landscape'
      ? 'max-w-[1120px] w-full'
      : 'max-w-[840px] w-full';

  const scoreTimeSig = resolveEffectiveTimeSignature(score);
  const scoreSistem = getEffectiveSistemNada(score);
  const showPathetHeader = score.aturanUkiran?.tampilkanHeaderPathet !== false;
  const showFontCredit = score.aturanUkiran?.tampilkanKreditFont !== false;

  const focusNextLyricCell = (bi: number, ii: number, gi: number, si: number, ins: InstrumentTrack) => {
    let nextGi = gi;
    let nextSi = si + 1;
    const curCells = ins.gatra[gi]?.sel.length ?? 4;
    if (nextSi >= curCells) {
      nextGi += 1;
      nextSi = 0;
    }
    if (nextGi >= ins.gatra.length) return;
    const nextKey = `${bi}:${ii}:${nextGi}:${nextSi}`;
    const el = lyricInputRefs.current.get(nextKey);
    if (el) {
      el.focus();
      el.select();
    }
    onSelectCell({
      bagianIdx: bi,
      instrumenIdx: ii,
      gatraIdx: nextGi,
      selIdx: nextSi,
      barisTangan: 'kanan',
    });
  };

  return (
    <div
      className={`flex-1 overflow-auto p-2.5 sm:p-4 md:p-8 ${deskBgClass} print:bg-white print:p-0`}
    >
      <div
        className={`mx-auto ${sheetWidthClass} bg-white dark:bg-[#1A1815] border border-[#E2DDD4] dark:border-[#322D27] shadow-sm rounded-xl sm:rounded-md p-4 sm:p-6 md:p-10 print-sheet ${
          score.aturanUkiran?.cetakHitamPutih !== false ? 'print-bw' : ''
        }`}
        style={{
          transform: zoomPercent !== 100 ? `scale(${zoomPercent / 100})` : undefined,
          transformOrigin: 'top center',
        }}
      >
        {/* Header Partitur */}
        {score.tampilkanHeaderCetak !== false && (
          <header className="border-b border-[#E2DDD4] dark:border-[#322D27] pb-4 mb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
            <div className="min-w-0">
              <button
                type="button"
                onClick={onOpenHeaderModal}
                disabled={readOnly}
                className="text-left group focus:outline-none"
                title="Klik untuk menyunting metadata partitur"
              >
                <h1
                  className={`${
                    score.aturanUkiran?.fontJudul === 'sans'
                      ? 'font-sans'
                      : 'font-display'
                  } text-2xl md:text-3xl font-bold tracking-tight text-[#1F1B16] dark:text-[#F3EFE8] group-hover:text-[#7A4A2B] dark:group-hover:text-[#E2A875] transition-colors`}
                >
                  {score.judul || 'Partitur Tanpa Judul'}
                </h1>
              </button>
              {score.subjudul && (
                <p className="text-sm text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                  {score.subjudul}
                </p>
              )}
              <div className="mt-1 text-xs text-[#6B6257] dark:text-[#B5AB9C] flex flex-wrap gap-x-3 gap-y-1">
                {score.pengarang && <span>Pengarang: {score.pengarang}</span>}
                {score.sumber && <span>Sumber: {score.sumber}</span>}
                {scoreSistem !== 'diatonis_umum' && score.bentukGendhing?.nama && (
                  <span>
                    Bĕntùk: {score.bentukGendhing.nama} (Kn:{' '}
                    {score.bentukGendhing.gatraPerKenong}, Kp:{' '}
                    {score.bentukGendhing.gatraPerKempul})
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              {onOpenBiramaModal && !readOnly && (
                <button
                  type="button"
                  onClick={() => onOpenBiramaModal('score')}
                  title="Atur tanda birama & pengelompokan ketukan"
                  className="px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-center transition-colors"
                >
                  <div className="text-[10px] uppercase tracking-wider text-[#6B6257] dark:text-[#B5AB9C]">
                    Birama
                  </div>
                  <div className="font-mono-tabular font-bold text-sm text-[#1F1B16] dark:text-[#F3EFE8]">
                    {formatTimeSignatureLabel(scoreTimeSig)}
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenHeaderModal}
                disabled={readOnly}
                className="text-right text-xs px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] transition-colors"
              >
                {showPathetHeader ? (
                  <div className="font-semibold uppercase tracking-wide text-[#7A4A2B] dark:text-[#E2A875]">
                    {scoreSistem === 'diatonis_umum'
                      ? 'Diatonis Umum (12-TET)'
                      : scoreSistem === 'kustom'
                      ? 'Tuning Embat Kustom'
                      : `Laras ${score.laras === 'slendro' ? 'Sléndro' : 'Pélog'} • Pathet ${score.pathet}`}
                  </div>
                ) : (
                  <div className="font-semibold uppercase tracking-wide text-[#7A4A2B] dark:text-[#E2A875]">
                    {score.notasi === 'angka' ? 'Not Angka' : 'Partitur Musik'}
                  </div>
                )}
                <div className="font-mono-tabular text-[11px] text-[#6B6257] dark:text-[#B5AB9C] mt-0.5">
                  1 = {score.nadaDasar} · {formatTimeSignatureLabel(scoreTimeSig)} · ♩= {score.tempo} BPM
                  {scoreSistem !== 'diatonis_umum' && score.irama ? ` · Irama ${score.irama}` : ''}
                </div>
              </button>
            </div>
          </header>
        )}

        {/* Daftar Bagian */}
        <div
          className="space-y-8"
          style={{
            rowGap: `${score.aturanUkiran?.jarakAntarSistemPx ?? 24}px`,
          }}
        >
          {score.bagian.map((bag, bi) => {
            const bagTimeSig = resolveEffectiveTimeSignature(score, bag);
            const bagSistem = getEffectiveSistemNada(score, bag);

            const orderedEntries = bag.instrumen
              .map((ins, ii) => ({ ins, ii }))
              .filter(({ ins }) => {
                if (
                  viewMode === 'parts' &&
                  extractInstrumentFilter !== 'all' &&
                  ins.jenis !== extractInstrumentFilter
                ) {
                  return false;
                }
                if (hideEmptyTracks && isTrackCompletelyEmpty(ins)) {
                  return false;
                }
                return true;
              });

            if (viewMode === 'parts' && extractInstrumentFilter === 'all') {
              orderedEntries.sort((a, b) => {
                const ia = customPartOrder.indexOf(a.ins.jenis);
                const ib = customPartOrder.indexOf(b.ins.jenis);
                return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
              });
            }

            return (
              <section
                key={bag.id}
                className={`avoid-break ${
                  viewMode === 'parts' && bi > 0 ? 'print-page-break' : ''
                }`}
              >
                {/* Header Bagian (Rehearsal Mark) */}
                <div className="flex items-center justify-between gap-2 mb-3 pb-1 border-b border-[#F0EBE2] dark:border-[#27221C]">
                  <div className="flex items-center gap-2 flex-wrap">
                    {readOnly ? (
                      <span className="px-2 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] text-xs font-bold uppercase tracking-wider text-[#7A4A2B] dark:text-[#E2A875]">
                        {bag.label}
                      </span>
                    ) : (
                      <input
                        type="text"
                        value={bag.label}
                        onChange={(e) => onUpdateSectionLabel(bi, e.target.value)}
                        aria-label={`Nama bagian ${bi + 1}`}
                        className="px-2 py-0.5 rounded bg-[#F0EBE2] dark:bg-[#27221C] text-xs font-bold uppercase tracking-wider text-[#7A4A2B] dark:text-[#E2A875] border border-transparent focus:border-[#7A4A2B] focus:outline-none w-36"
                      />
                    )}
                    {bag.biramaOverride && (
                      <button
                        type="button"
                        onClick={() => !readOnly && onOpenBiramaModal?.('section', bi)}
                        className="px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[11px] font-mono-tabular font-semibold text-[#7A4A2B] dark:text-[#E2A875]"
                        title="Override birama bagian"
                      >
                        Birama {formatTimeSignatureLabel(bagTimeSig)}
                      </button>
                    )}
                    {bag.irama && (
                      <span className="text-[11px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C]">
                        Irama {bag.irama}
                      </span>
                    )}
                    {showPathetHeader && (bag.laras || bag.pathet || bag.sistemNada) && (
                      <span className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                        ({bagSistem === 'diatonis_umum' ? 'Diatonis' : `${bag.laras ?? score.laras} ${bag.pathet ?? score.pathet}`})
                      </span>
                    )}
                  </div>
                  <div className="no-print flex items-center gap-1">
                    {!readOnly && onOpenBiramaModal && (
                      <button
                        type="button"
                        onClick={() => onOpenBiramaModal('section', bi)}
                        className="px-1.5 py-0.5 rounded text-[10px] text-[#6B6257] dark:text-[#B5AB9C] hover:text-[#7A4A2B] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
                        title="Atur birama khusus untuk bagian ini"
                      >
                        Birama Bagian
                      </button>
                    )}
                    {!readOnly && score.bagian.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveSection(bi)}
                        aria-label={`Hapus bagian ${bag.label}`}
                        className="p-1 rounded text-[#6B6257] hover:text-[#A3271B] hover:bg-[#A3271B]/10"
                        title="Hapus bagian ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Baris Instrumen */}
                <div className="space-y-5">
                  {orderedEntries.map(({ ins, ii }) => {
                    const effectiveNotasi =
                      ins.notasiTampil ??
                      (score.notasi === 'gabungan' || score.notasi === 'umum'
                        ? 'angka'
                        : score.notasi);
                    const twoRow = isTwoRowInstrument(ins.jenis);
                    const trackVocal = isVocalInstrument(ins.jenis);
                    const trackRebab = isRebabInstrument(ins.jenis);

                    // Kelompokkan gatra menjadi baris (atau 1 baris panjang di panorama)
                    const rows: Array<Array<{ gtr: Gatra; gi: number }>> = [];
                    if (viewMode === 'panorama') {
                      rows.push(ins.gatra.map((gtr, gi) => ({ gtr, gi })));
                    } else {
                      let currentRow: Array<{ gtr: Gatra; gi: number }> = [];
                      ins.gatra.forEach((gtr, gi) => {
                        currentRow.push({ gtr, gi });
                        const reachCount = currentRow.length >= perBaris;
                        if (reachCount || gtr.systemBreak || gtr.pageBreak) {
                          rows.push(currentRow);
                          currentRow = [];
                        }
                      });
                      if (currentRow.length > 0) rows.push(currentRow);
                    }

                    return (
                      <div
                        key={ins.id}
                        className={`${
                          viewMode === 'parts' && ii > 0 ? 'print-page-break pt-4' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            {readOnly ? (
                              <span className="text-xs font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                                {ins.label}
                              </span>
                            ) : (
                              <input
                                type="text"
                                value={ins.label}
                                onChange={(e) =>
                                  onUpdateInstrumentLabel(bi, ii, e.target.value)
                                }
                                aria-label={`Label instrumen ${ins.label}`}
                                className="text-xs font-semibold text-[#6B6257] dark:text-[#B5AB9C] bg-transparent border-b border-transparent focus:border-[#7A4A2B] focus:outline-none w-44"
                              />
                            )}
                            {pengingatLarasBaris && showPathetHeader && (
                              <span className="text-[10px] text-[#9A6B1F] dark:text-[#E8C170]">
                                [
                                {bagSistem === 'diatonis_umum'
                                  ? `1=${score.nadaDasar}`
                                  : `${bag.laras ?? score.laras} ${bag.pathet ?? score.pathet}`}
                                ]
                              </span>
                            )}
                          </div>
                          {!readOnly && (
                            <div className="no-print flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onAddGatra(bi, ii)}
                                className="px-2 py-0.5 text-[11px] rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] inline-flex items-center gap-1"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Gatra</span>
                              </button>
                              {bag.instrumen.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => onRemoveInstrument(bi, ii)}
                                  aria-label={`Hapus instrumen ${ins.label}`}
                                  className="p-1 rounded text-[#6B6257] hover:text-[#A3271B]"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Baris-baris gatra */}
                        <div className="space-y-3">
                          {rows.map((rowItems, rowIdx) => {
                            // Hitung kompresi istirahat panjang (Multi-bar rest F07.5)
                            const renderUnits: Array<
                              | { kind: 'gatra'; gtr: Gatra; gi: number }
                              | { kind: 'multirest'; count: number; startGi: number }
                            > = [];
                            if (istirahatPanjangOtomatis && rowItems.length >= 2) {
                              let idx = 0;
                              while (idx < rowItems.length) {
                                const cur = rowItems[idx];
                                const curSelected = cur.gtr.sel.some((_, si) =>
                                  isCellActive({
                                    bagianIdx: bi,
                                    instrumenIdx: ii,
                                    gatraIdx: cur.gi,
                                    selIdx: si,
                                    barisTangan: 'kanan',
                                  })
                                );
                                if (!curSelected && isGatraEmptyOrRest(cur.gtr)) {
                                  let run = 1;
                                  while (
                                    idx + run < rowItems.length &&
                                    isGatraEmptyOrRest(rowItems[idx + run].gtr) &&
                                    !rowItems[idx + run].gtr.sel.some((_, si) =>
                                      isCellActive({
                                        bagianIdx: bi,
                                        instrumenIdx: ii,
                                        gatraIdx: rowItems[idx + run].gi,
                                        selIdx: si,
                                        barisTangan: 'kanan',
                                      })
                                    )
                                  ) {
                                    run += 1;
                                  }
                                  if (run >= 2) {
                                    renderUnits.push({
                                      kind: 'multirest',
                                      count: run,
                                      startGi: cur.gi,
                                    });
                                    idx += run;
                                    continue;
                                  }
                                }
                                renderUnits.push({ kind: 'gatra', gtr: cur.gtr, gi: cur.gi });
                                idx += 1;
                              }
                            } else {
                              rowItems.forEach((it) =>
                                renderUnits.push({ kind: 'gatra', gtr: it.gtr, gi: it.gi })
                              );
                            }

                            const firstNum = rowItems[0]?.gtr.nomor ?? 1;
                            const lastHasPageBreak = rowItems[rowItems.length - 1]?.gtr.pageBreak;

                            return (
                              <div
                                key={rowIdx}
                                className={`flex items-stretch gap-2 ${
                                  lastHasPageBreak ? 'print-page-break' : ''
                                }`}
                              >
                                {score.aturanUkiran?.tampilkanNomorGatra !== false && (
                                  <div className="w-6 shrink-0 pt-2 text-[10px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C] text-right select-none">
                                    {firstNum}
                                  </div>
                                )}

                                <div className="flex-1 flex flex-wrap items-stretch gap-2">
                                  {renderUnits.map((unit, uIdx) => {
                                    if (unit.kind === 'multirest') {
                                      return (
                                        <button
                                          key={`mr_${uIdx}`}
                                          type="button"
                                          onClick={() =>
                                            onSelectCell({
                                              bagianIdx: bi,
                                              instrumenIdx: ii,
                                              gatraIdx: unit.startGi,
                                              selIdx: 0,
                                              barisTangan: 'kanan',
                                            })
                                          }
                                          className="min-w-[140px] px-4 py-2 rounded border border-dashed border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-center gap-2 text-xs text-[#6B6257] dark:text-[#B5AB9C] hover:border-[#7A4A2B]"
                                          title="Istirahat panjang terkompresi — klik untuk menyunting"
                                        >
                                          <span className="h-[3px] w-8 bg-current rounded-full" />
                                          <span className="font-mono-tabular font-semibold">
                                            {unit.count} gatra
                                          </span>
                                          <span className="h-[3px] w-8 bg-current rounded-full" />
                                        </button>
                                      );
                                    }

                                    const { gtr, gi } = unit;
                                    const effTimeSig = resolveEffectiveTimeSignature(score, bag, gtr);
                                    const expectedBeats = getExpectedCellCount(effTimeSig);
                                    const beats = countGatraBeats(gtr, 1, effTimeSig);
                                    const badBeat =
                                      effTimeSig.mode !== 'bebas' &&
                                      gtr.sel.some((c) => Boolean(c.lapisan?.[1])) &&
                                      Math.abs(beats - expectedBeats) > 0.01;

                                    const showBeamOverlay =
                                      effectiveNotasi === 'angka' || effectiveNotasi === 'ganda';
                                    const showChordLane =
                                      bagSistem === 'diatonis_umum' ||
                                      effectiveNotasi === 'angka' ||
                                      effectiveNotasi === 'ganda' ||
                                      gtr.sel.some((c) => Boolean(c.simbolAkor));

                                    const renderCellRow = (
                                      cells: Cell[],
                                      barisTangan: 'kanan' | 'kiri'
                                    ) => (
                                      <div className="space-y-0.5">
                                        {showBeamOverlay && barisTangan === 'kanan' && (
                                          <AngkaContinuousBeamBar
                                            cells={cells}
                                            timeSpec={effTimeSig}
                                            layer={1}
                                          />
                                        )}
                                        <div
                                          className="grid gap-1"
                                          style={{
                                            gridTemplateColumns: `repeat(${Math.max(1, cells.length)}, minmax(0, 1fr))`,
                                          }}
                                        >
                                          {cells.map((cell, si) => {
                                            const addr: CellAddress = {
                                              bagianIdx: bi,
                                              instrumenIdx: ii,
                                              gatraIdx: gi,
                                              selIdx: si,
                                              barisTangan,
                                            };
                                            const active = isCellActive(addr);
                                            const selected = isCellSelected(ins, addr);
                                            const playing = isCellPlaying(addr);
                                            const lyricKey = `${bi}:${ii}:${gi}:${si}`;

                                            return (
                                              <div key={cell.id} className="flex flex-col items-center">
                                                {/* Baris Akor inline (C, Dm7, G7...) */}
                                                {showChordLane &&
                                                  barisTangan === 'kanan' &&
                                                  onUpdateCellAkor &&
                                                  (!readOnly || cell.simbolAkor) && (
                                                    <input
                                                      type="text"
                                                      value={cell.simbolAkor ?? ''}
                                                      disabled={readOnly}
                                                      placeholder={active ? 'Akor' : ''}
                                                      onChange={(e) =>
                                                        onUpdateCellAkor(addr, e.target.value)
                                                      }
                                                      aria-label={`Simbol akor gatra ${gtr.nomor} ketukan ${si + 1}`}
                                                      className="w-10 text-center text-[10px] font-bold tracking-tight text-[#7A4A2B] dark:text-[#E2A875] bg-transparent border-b border-transparent hover:border-[#DDD5C8] focus:border-[#7A4A2B] focus:outline-none placeholder:text-[#B5AB9C]/60"
                                                    />
                                                  )}

                                                {/* Teks sistem / staf di atas */}
                                                {(cell.teksSistem || cell.teksStaf) && (
                                                  <div className="text-[10px] font-semibold text-[#7A4A2B] dark:text-[#E2A875] mb-0.5 truncate max-w-[64px]">
                                                    {cell.teksSistem || cell.teksStaf}
                                                  </div>
                                                )}

                                                <button
                                                  type="button"
                                                  onClick={(e) => onSelectCell(addr, e.shiftKey)}
                                                  className={`relative w-10 min-h-[38px] rounded flex flex-col items-center justify-center transition-colors focus:outline-none ${
                                                    playing
                                                      ? 'bg-[#9A6B1F]/25 ring-2 ring-[#9A6B1F]'
                                                      : active
                                                      ? 'bg-[#7A4A2B]/15 ring-2 ring-[#7A4A2B] dark:ring-[#E2A875]'
                                                      : selected
                                                      ? 'bg-[#7A4A2B]/10 ring-1 ring-[#7A4A2B]/50'
                                                      : 'hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
                                                  }`}
                                                  aria-label={`${ins.label} Gatra ${gtr.nomor} Ketukan ${si + 1}`}
                                                >
                                                  {effectiveNotasi === 'ganda' ? (
                                                    <div className="flex flex-col items-center gap-0.5">
                                                      <TokenRender
                                                        token={cell.lapisan?.[1]}
                                                        mode="angka"
                                                        score={score}
                                                        customPacks={customPacks}
                                                        useNativeFont={useNativeFont}
                                                        enableSs01={enableSs01}
                                                        supressIndividualUnderline
                                                      />
                                                      <TokenRender
                                                        token={cell.lapisan?.[1]}
                                                        mode="kepatihan"
                                                        score={score}
                                                        customPacks={customPacks}
                                                        useNativeFont={useNativeFont}
                                                        enableSs01={enableSs01}
                                                      />
                                                    </div>
                                                  ) : (
                                                    layersToDisplay.map((ly) => {
                                                      const tok = cell.lapisan?.[ly];
                                                      if (!tok && ly > 1) return null;
                                                      const isActiveLayer = ly === activeLayer;
                                                      return (
                                                        <div
                                                          key={ly}
                                                          className={
                                                            ly > 1
                                                              ? `text-xs opacity-75 ${
                                                                  isActiveLayer ? 'font-bold' : ''
                                                                }`
                                                              : ''
                                                          }
                                                        >
                                                          <TokenRender
                                                            token={tok}
                                                            mode={effectiveNotasi}
                                                            score={score}
                                                            customPacks={customPacks}
                                                            useNativeFont={useNativeFont}
                                                            enableSs01={enableSs01}
                                                            supressIndividualUnderline={
                                                              showBeamOverlay && ly === 1
                                                            }
                                                          />
                                                        </div>
                                                      );
                                                    })
                                                  )}
                                                </button>

                                                {/* Baris Cakepan / Lirik Vokal Cerdas (- lompat, Spasi extender _) */}
                                                {trackVocal && barisTangan === 'kanan' && (
                                                  <input
                                                    ref={(el) => {
                                                      if (el) lyricInputRefs.current.set(lyricKey, el);
                                                      else lyricInputRefs.current.delete(lyricKey);
                                                    }}
                                                    type="text"
                                                    value={cell.lirik ?? ''}
                                                    disabled={readOnly}
                                                    placeholder="—"
                                                    onChange={(e) => onUpdateLirik(addr, e.target.value)}
                                                    onKeyDown={(e) => {
                                                      if (readOnly) return;
                                                      if (e.key === '-') {
                                                        e.preventDefault();
                                                        const curVal = (cell.lirik ?? '').trimEnd();
                                                        onUpdateLirik(
                                                          addr,
                                                          curVal.endsWith('-') ? curVal : curVal ? `${curVal}-` : '-'
                                                        );
                                                        focusNextLyricCell(bi, ii, gi, si, ins);
                                                      } else if (e.key === ' ') {
                                                        e.preventDefault();
                                                        if (!(cell.lirik ?? '').trim()) {
                                                          onUpdateLirik(addr, '_');
                                                        }
                                                        focusNextLyricCell(bi, ii, gi, si, ins);
                                                      }
                                                    }}
                                                    aria-label={`Cakepan gatra ${gtr.nomor} ketukan ${si + 1}`}
                                                    className="mt-0.5 w-11 text-center text-[11px] text-[#1F1B16] dark:text-[#F3EFE8] bg-transparent border-b border-transparent focus:border-[#7A4A2B] focus:outline-none"
                                                  />
                                                )}

                                                {/* Baris Jari Rebab (a/b/c/d) */}
                                                {trackRebab && barisTangan === 'kanan' && (
                                                  <select
                                                    value={cell.jariRebab ?? ''}
                                                    disabled={readOnly}
                                                    onChange={(e) =>
                                                      onUpdateJariRebab(
                                                        addr,
                                                        e.target.value as '' | 'a' | 'b' | 'c' | 'd'
                                                      )
                                                    }
                                                    aria-label={`Posisi jari rebab gatra ${gtr.nomor} ketukan ${si + 1}`}
                                                    className="no-print mt-0.5 text-[10px] bg-transparent text-[#6B6257] dark:text-[#B5AB9C] focus:outline-none"
                                                  >
                                                    <option value="">-</option>
                                                    <option value="a">a</option>
                                                    <option value="b">b</option>
                                                    <option value="c">c</option>
                                                    <option value="d">d</option>
                                                  </select>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );

                                    return (
                                      <div
                                        key={gtr.id}
                                        className={`group relative rounded px-2 py-1.5 border ${
                                          badBeat
                                            ? 'border-[#8A5A00]/60 bg-[#8A5A00]/5'
                                            : 'border-[#E6DFD3] dark:border-[#3A342C]'
                                        }`}
                                      >
                                        {(showHandles ||
                                          gtr.biramaOverride ||
                                          effTimeSig.mode === 'bebas') && (
                                          <div className="no-print flex items-center justify-between gap-1 text-[9px] font-mono-tabular text-[#6B6257] dark:text-[#B5AB9C] mb-1">
                                            <div className="flex items-center gap-1">
                                              <span>#{gtr.nomor}</span>
                                              {gtr.biramaOverride && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    !readOnly && onOpenBiramaModal?.('gatra', bi, gi)
                                                  }
                                                  className="px-1 rounded bg-[#7A4A2B]/15 text-[#7A4A2B] dark:text-[#E2A875] font-bold"
                                                  title="Override birama birama gatra ini"
                                                >
                                                  {formatTimeSignatureLabel(effTimeSig)}
                                                </button>
                                              )}
                                            </div>
                                            {!readOnly && (
                                              <div className="flex items-center gap-1">
                                                {(effTimeSig.mode === 'bebas' || showHandles) &&
                                                  onAddCellInGatra &&
                                                  onRemoveCellInGatra && (
                                                    <>
                                                      <button
                                                        type="button"
                                                        onClick={() => onRemoveCellInGatra(bi, ii, gi)}
                                                        disabled={gtr.sel.length <= 1}
                                                        title="Kurangi 1 ketukan pada gatra"
                                                        className="px-1 rounded hover:bg-[#F0EBE2] disabled:opacity-30"
                                                      >
                                                        <Minus className="w-2.5 h-2.5" />
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => onAddCellInGatra(bi, ii, gi)}
                                                        disabled={gtr.sel.length >= 16}
                                                        title="Tambah 1 ketukan pada gatra"
                                                        className="px-1 rounded hover:bg-[#F0EBE2] disabled:opacity-30"
                                                      >
                                                        <Plus className="w-2.5 h-2.5" />
                                                      </button>
                                                    </>
                                                  )}
                                                {showHandles && (
                                                  <>
                                                    <button
                                                      type="button"
                                                      onClick={() => onToggleBreak(bi, ii, gi, 'system')}
                                                      title="Pemisah baris"
                                                      className={`px-1 rounded ${
                                                        gtr.systemBreak
                                                          ? 'bg-[#7A4A2B] text-white'
                                                          : 'hover:bg-[#F0EBE2]'
                                                      }`}
                                                    >
                                                      <CornerDownLeft className="w-2.5 h-2.5" />
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() => onToggleBreak(bi, ii, gi, 'page')}
                                                      title="Pemisah halaman"
                                                      className={`px-1 rounded ${
                                                        gtr.pageBreak
                                                          ? 'bg-[#7A4A2B] text-white'
                                                          : 'hover:bg-[#F0EBE2]'
                                                      }`}
                                                    >
                                                      <Scissors className="w-2.5 h-2.5" />
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() => onDuplicateGatra(bi, ii, gi)}
                                                      title="Duplikat gatra"
                                                      className="px-1 rounded hover:bg-[#F0EBE2]"
                                                    >
                                                      <Copy className="w-2.5 h-2.5" />
                                                    </button>
                                                    {ins.gatra.length > 1 && (
                                                      <button
                                                        type="button"
                                                        onClick={() => onRemoveGatra(bi, ii, gi)}
                                                        title="Hapus gatra"
                                                        className="px-1 rounded hover:text-[#A3271B]"
                                                      >
                                                        <Trash2 className="w-2.5 h-2.5" />
                                                      </button>
                                                    )}
                                                  </>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        )}

                                        {renderCellRow(gtr.sel, 'kanan')}

                                        {twoRow && gtr.selKiri && (
                                          <>
                                            <div className="my-1 border-t border-[#7A4A2B]/40 dark:border-[#E2A875]/40" />
                                            {renderCellRow(gtr.selKiri, 'kiri')}
                                            {!readOnly && (
                                              <input
                                                type="text"
                                                value={gtr.namaTabuhan ?? ''}
                                                placeholder="nama tabuhan..."
                                                onChange={(e) =>
                                                  onUpdateNamaTabuhan(bi, ii, gi, e.target.value)
                                                }
                                                className="mt-1 w-full text-[10px] italic text-[#6B6257] dark:text-[#B5AB9C] bg-transparent focus:outline-none border-t border-transparent focus:border-[#7A4A2B]"
                                              />
                                            )}
                                          </>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Tombol Tambah Bagian di bawah lembar */}
        {!readOnly && (
          <div className="no-print mt-8 pt-4 border-t border-dashed border-[#DDD5C8] dark:border-[#3A342C] flex justify-center">
            <button
              type="button"
              onClick={() => onAddSection()}
              className="px-3 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-xs font-medium hover:border-[#7A4A2B] inline-flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Tambah Bagian Baru</span>
            </button>
          </div>
        )}

        {/* Footer Cetak PDF (8pt, tampil saat @media print) */}
        <footer className="print-footer hidden justify-between items-center gap-4">
          <span>{showFontCredit ? KRIDHAMARDAWA_CREDIT : 'Disusun di Laras Etam Studio'}</span>
          {score.tampilkanNomorHalaman !== false && (
            <span className="shrink-0 font-mono-tabular">Laras Etam</span>
          )}
        </footer>
      </div>
    </div>
  );
};
