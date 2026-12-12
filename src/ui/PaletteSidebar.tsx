import { ChevronLeft, ChevronRight, Plus, Sparkles, Star } from 'lucide-react';
import {
  CustomNotationPack,
  EditorPreferences,
  InstrumentType,
  Irama,
  Laras,
  LayerNumber,
  NotationMode,
  Pathet,
  SistemNada,
} from '../model/types';
import { KEPATIHAN_PATHET_BY_LARAS, PATHET_LABELS } from '../model/notationContext';
import {
  getPlesedanFontChar,
  KENDHANG_STROKES,
  KOLOTOMIK_SYMBOLS,
  PENANDA_SYMBOLS,
} from '../notasi/kridhamardawa';
import { noteToKridhamardawaChar } from '../notasi/conversion';
import { getInstrumentsByGroup } from '../notasi/midiInstruments';
import { FULL_INSTRUMENT_CATALOG } from '../audio/instrumentCatalog';

export type KeypadLayoutId = 'nada' | 'kolotomik' | 'kendhang' | 'penanda' | 'kustom';

interface PaletteSidebarProps {
  collapsed: boolean;
  isDrawer?: boolean;
  isBlendScore?: boolean;
  onToggleCollapse: () => void;
  laras: Laras;
  sistemNada?: SistemNada;
  pathet: Pathet;
  irama: Irama;
  modeInput: NotationMode;
  useNativeFont?: boolean;
  activeLayer: LayerNumber;
  keypadLayout: KeypadLayoutId;
  onChangeKeypadLayout: (layout: KeypadLayoutId) => void;
  modeInputDurasi: EditorPreferences['modeInputDurasi'];
  onChangeModeInputDurasi: (mode: EditorPreferences['modeInputDurasi']) => void;
  lockedDuration: 'none' | 'J' | 'K' | 'L';
  onChangeLockedDuration: (dur: 'none' | 'J' | 'K' | 'L') => void;
  pendingSequence: '8' | '9' | null;
  pendingModifiers: string[];
  pendingPlesedan: 1 | 2 | 3 | 4 | 5 | 6 | 7 | null;
  favoriteSymbols: string[];
  customPacks?: CustomNotationPack[];
  onToggleFavoriteSymbol: (symId: string) => void;
  onChangeLayer: (layer: LayerNumber) => void;
  onInsertNote: (derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7, oktaf: -2 | -1 | 0 | 1 | 2, oktafAlt7?: boolean) => void;
  onInsertSela: () => void;
  onInsertPerpanjangan: () => void;
  onToggleModifier: (mod: string) => void;
  onToggleKromatik?: (kind: 'naik' | 'turun' | 'pugar') => void;
  onToggleTitik?: () => void;
  onInsertCustomGlyph?: (pack: CustomNotationPack, glyphId: string, kode: string) => void;
  onOpenCustomStudio?: () => void;
  onOpenInstrumentSelector?: () => void;
  onSetPlesedan: (degree: 1 | 2 | 3 | 4 | 5 | 6 | 7) => void;
  onStartKempyung: () => void;
  onInsertPenanda: (kode: string) => void;
  onInsertKendhang: (kode: string) => void;
  onChangeLaras: (laras: Laras) => void;
  onChangeSistemNada?: (sistem: SistemNada) => void;
  onChangePathet: (pathet: Pathet) => void;
  onChangeIrama: (irama: Irama) => void;
  onAddInstrument: (jenis: InstrumentType) => void;
  onAddSection: (notasi?: 'kepatihan' | 'angka' | 'ganda') => void;
}

const PITCH_DEGREES: Array<1 | 2 | 3 | 4 | 5 | 6 | 7> = [1, 2, 3, 4, 5, 6, 7];

export function PaletteSidebar({
  collapsed,
  isDrawer = false,
  isBlendScore = false,
  onToggleCollapse,
  laras,
  sistemNada,
  pathet,
  irama,
  modeInput,
  useNativeFont = false,
  activeLayer,
  keypadLayout,
  onChangeKeypadLayout,
  modeInputDurasi,
  onChangeModeInputDurasi,
  lockedDuration,
  onChangeLockedDuration,
  pendingSequence,
  pendingModifiers,
  pendingPlesedan,
  favoriteSymbols,
  customPacks = [],
  onToggleFavoriteSymbol,
  onChangeLayer,
  onInsertNote,
  onInsertSela,
  onInsertPerpanjangan,
  onToggleModifier,
  onToggleKromatik,
  onToggleTitik,
  onInsertCustomGlyph,
  onOpenCustomStudio,
  onOpenInstrumentSelector,
  onSetPlesedan,
  onStartKempyung,
  onInsertPenanda,
  onInsertKendhang,
  onChangeLaras,
  onChangeSistemNada,
  onChangePathet,
  onChangeIrama,
  onAddInstrument,
  onAddSection,
}: PaletteSidebarProps) {
  const isAngkaMode = modeInput === 'angka';
  const effectiveSistem: SistemNada = sistemNada ?? (isAngkaMode ? 'diatonis_umum' : laras);
  const disable4And7 =
    effectiveSistem === 'slendro' ||
    effectiveSistem === 'pentatonik_mayor' ||
    effectiveSistem === 'pentatonik_minor';
  const groupedInstruments = getInstrumentsByGroup();

  // Kelompokkan menjadi 3 tab bersih: Nada, Simbol (Kolotomik + Kendhang + Penanda), Kustom
  const uiTab: 'nada' | 'simbol' | 'kustom' =
    keypadLayout === 'kustom'
      ? 'kustom'
      : keypadLayout === 'kolotomik' || keypadLayout === 'kendhang' || keypadLayout === 'penanda'
      ? 'simbol'
      : 'nada';

  const validPathets = KEPATIHAN_PATHET_BY_LARAS[laras];
  const pathetOptions = validPathets.includes(pathet) || !pathet
    ? validPathets
    : [...validPathets, pathet];

  if (collapsed && !isDrawer) {
    return (
      <aside className="no-print w-14 border-r border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] flex flex-col items-center py-3 gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="Perluas palet nada"
          title="Perluas Palet Nada"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="flex flex-col gap-1.5">
          {([1, 2, 3, 4, 5, 6, 7] as const).map((deg) => {
            const disabled = disable4And7 && (deg === 4 || deg === 7);
            return (
              <button
                key={deg}
                type="button"
                disabled={disabled}
                onClick={() => onInsertNote(deg, 0)}
                className="w-9 h-9 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-bold disabled:opacity-30 hover:border-[#18181B] dark:hover:border-[#E2A875]"
              >
                {deg}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onInsertSela}
            title={isAngkaMode ? 'Diam (0)' : 'Sela (.)'}
            className="w-9 h-9 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-bold hover:border-[#18181B] dark:hover:border-[#E2A875]"
          >
            {isAngkaMode ? '0' : '.'}
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={`no-print ${
        isDrawer ? 'w-full h-full' : 'w-64 border-r border-[#E2E6EE] dark:border-[#322D27]'
      } bg-white dark:bg-[#1A1815] flex flex-col overflow-y-auto shrink-0 text-xs`}
    >
      <div className="px-3.5 py-2.5 border-b border-[#E2E6EE] dark:border-[#322D27] flex items-center justify-between">
        <span className="font-semibold text-xs text-[#0F172A] dark:text-[#F3EFE8]">
          {isAngkaMode ? 'Palet Not Angka' : 'Palet Kepatihan'}
        </span>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isDrawer ? 'Tutup palet' : 'Ciutkan palet'}
          className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Sistem Nada / Laras / Pathet / Irama */}
      <div className="p-3 border-b border-[#E2E6EE] dark:border-[#322D27] space-y-2">
        {onChangeSistemNada && (
          <label className="space-y-1 block">
            <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">
              {isAngkaMode ? 'Tangga Nada' : 'Sistem Nada'}
            </span>
            <select
              value={effectiveSistem}
              onChange={(e) => onChangeSistemNada(e.target.value as SistemNada)}
              className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
            >
              {(isAngkaMode || isBlendScore) && (
                <>
                  <option value="diatonis_umum">Diatonik Mayor (12-TET)</option>
                  <option value="diatonis_minor">Diatonik Minor Asli</option>
                  <option value="pentatonik_mayor">Pentatonik Mayor</option>
                  <option value="pentatonik_minor">Pentatonik Minor</option>
                </>
              )}
              {(!isAngkaMode || isBlendScore) && (
                <>
                  <option value="slendro">Laras Sléndro</option>
                  <option value="pelog">Laras Pélog</option>
                </>
              )}
              <option value="kustom">{isAngkaMode ? 'Bebas / Embat Kustom' : 'Embat Kustom'}</option>
            </select>
          </label>
        )}

        {!isAngkaMode && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Laras</span>
                <select
                  value={laras}
                  onChange={(e) => onChangeLaras(e.target.value as Laras)}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="slendro">Sléndro</option>
                  <option value="pelog">Pélog</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Pathet</span>
                <select
                  value={pathet}
                  onChange={(e) => onChangePathet(e.target.value as Pathet)}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="">Tidak dipilih</option>
                  {pathetOptions.map((p) =>
                    p ? (
                      <option key={p} value={p}>
                        {PATHET_LABELS[p] ?? p}
                      </option>
                    ) : null
                  )}
                </select>
              </label>
            </div>
            <label className="space-y-1 block">
              <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Irama</span>
              <select
                value={irama}
                onChange={(e) => onChangeIrama(e.target.value as Irama)}
                className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
              >
                <option value="">Baku (Kosong)</option>
                <option value="I">Irama I (Lancar/Tanggung)</option>
                <option value="II">Irama II (Dadi)</option>
                <option value="III">Irama III (Wilĕd)</option>
                <option value="IV">Irama IV (Rangkĕp)</option>
              </select>
            </label>
          </>
        )}
      </div>

      {/* 3 Tab Segmented Rapi: Nada | Simbol | Kustom */}
      <div className="px-3 pt-2.5 pb-1 shrink-0">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF1F6] dark:bg-[#25211D]">
          {(
            [
              ['nada', 'Nada', 'nada'],
              ['simbol', 'Simbol', isAngkaMode ? 'penanda' : 'kolotomik'],
              ['kustom', 'Kustom', 'kustom'],
            ] as const
          ).map(([id, lbl, targetLayout]) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeKeypadLayout(targetLayout)}
              className={`min-h-[32px] px-2 py-1 rounded-lg text-xs transition-colors whitespace-nowrap ${
                uiTab === id
                  ? 'bg-white dark:bg-[#1A1815] text-[#0F172A] dark:text-[#E2A875] font-semibold shadow-sm'
                  : 'text-[#526075] dark:text-[#AEA598] hover:text-[#0F172A] dark:hover:text-[#F3EFE8] font-medium'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 space-y-3.5 flex-1">
        {(pendingSequence || pendingModifiers.length > 0 || (!isAngkaMode && pendingPlesedan)) && (
          <div className="rounded-lg bg-[#18181B]/8 dark:bg-[#E2A875]/15 border border-[#18181B]/25 dark:border-[#E2A875]/35 px-2.5 py-1.5 text-[11px] font-medium text-[#0F172A] dark:text-[#E2A875]">
            Antrian: {pendingSequence ? `Seq ${pendingSequence}→` : ''}
            {!isAngkaMode && pendingPlesedan ? `Plèsèdan ${pendingPlesedan} ` : ''}
            {pendingModifiers.join('+')}
          </div>
        )}

        {uiTab === 'nada' && (
          <>
            {/* Mode durasi & Kunci Durasi */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#526075] dark:text-[#AEA598]">
                <span>Durasi</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeModeInputDurasi(
                      modeInputDurasi === 'durasiSebelumNada'
                        ? 'nadaSebelumDurasi'
                        : 'durasiSebelumNada'
                    )
                  }
                  className="font-medium text-[#0F172A] dark:text-[#E2A875] hover:underline"
                >
                  {modeInputDurasi === 'durasiSebelumNada' ? 'Durasi → Nada' : 'Nada → Durasi'}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    ['none', '1x'],
                    ['J', '½ (J)'],
                    ['K', '¼ (K)'],
                    ['L', '⅛ (L)'],
                  ] as const
                ).map(([code, lbl]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeLockedDuration(code)}
                    className={`min-h-[34px] rounded-lg border text-[11px] font-medium transition-colors ${
                      lockedDuration === code
                        ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#11100E] dark:border-[#E2A875] font-semibold'
                        : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Lapisan Suara */}
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-[#526075] dark:text-[#AEA598] mr-1">Lapisan:</span>
              {([1, 2, 3, 4] as LayerNumber[]).map((ly) => (
                <button
                  key={ly}
                  type="button"
                  onClick={() => onChangeLayer(ly)}
                  className={`flex-1 min-h-[32px] rounded-lg border text-[11px] font-semibold transition-colors ${
                    activeLayer === ly
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#11100E] dark:border-[#E2A875]'
                      : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]'
                  }`}
                >
                  L{ly}
                </button>
              ))}
            </div>

            {/* Papan 3 Oktaf: Tinggi, Tengah, Rendah */}
            {(
              [
                [isAngkaMode ? 'Oktaf Tinggi (+1)' : 'Oktaf Alit (+1)', 1],
                [isAngkaMode ? 'Oktaf Tengah (0)' : 'Oktaf Sedheng (0)', 0],
                [isAngkaMode ? 'Oktaf Rendah (-1)' : 'Oktaf Agĕng (-1)', -1],
              ] as Array<[string, -1 | 0 | 1]>
            ).map(([label, oct]) => (
              <div key={oct} className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">
                  {label}
                </span>
                <div className="grid grid-cols-7 gap-1">
                  {PITCH_DEGREES.map((deg) => {
                    const disabled = disable4And7 && (deg === 4 || deg === 7);
                    const kridhaChar = noteToKridhamardawaChar(deg, oct);
                    return (
                      <button
                        key={deg}
                        type="button"
                        disabled={disabled}
                        onClick={() => onInsertNote(deg, oct)}
                        title={
                          disabled
                            ? `Nada ${deg} tidak tersedia pada sistem nada aktif`
                            : `Nada ${deg} (oktaf ${oct})`
                        }
                        className={`${
                          isDrawer ? 'h-10' : 'h-9'
                        } rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA]/60 dark:bg-[#25211D]/70 font-bold hover:border-[#18181B] dark:hover:border-[#E2A875] disabled:opacity-30 flex items-center justify-center transition-colors`}
                      >
                        {!isAngkaMode && useNativeFont ? (
                          <span className="font-kridhamardawa text-lg leading-none">
                            {kridhaChar}
                          </span>
                        ) : (
                          deg
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Sela/Diam, Perpanjangan, Kempyung (Kepatihan) / Titik (Angka) */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onInsertSela}
                className="min-h-[36px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold"
              >
                {isAngkaMode ? '0 Diam' : '. Sela'}
              </button>
              <button
                type="button"
                onClick={onInsertPerpanjangan}
                className="min-h-[36px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold"
              >
                - Tarik
              </button>
              {isAngkaMode ? (
                onToggleTitik ? (
                  <button
                    type="button"
                    onClick={onToggleTitik}
                    className="min-h-[36px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold"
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
                  className="min-h-[36px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold"
                >
                  / Kmpy
                </button>
              )}
            </div>

            {isAngkaMode && onToggleKromatik && (
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleKromatik('naik')}
                  className="min-h-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-semibold"
                >
                  / Naik
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('turun')}
                  className="min-h-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-semibold"
                >
                  \ Turun
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('pugar')}
                  className="min-h-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-semibold"
                >
                  ♮ Pugar
                </button>
              </div>
            )}

            <div className="grid grid-cols-4 gap-1">
              {(['J', 'K', 'L', 'U2'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onToggleModifier(m)}
                  className="min-h-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-medium"
                >
                  {m === 'U2' ? 'Ulang×2' : m}
                </button>
              ))}
            </div>

            {/* Plèsèdan 1-7 hanya di Kepatihan */}
            {!isAngkaMode && (
              <div className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">
                  Plèsèdan (Shift+Q..U)
                </span>
                <div className="grid grid-cols-7 gap-1">
                  {PITCH_DEGREES.map((deg) => {
                    const disabled = disable4And7 && (deg === 4 || deg === 7);
                    const plesedanGlyph = getPlesedanFontChar(deg);
                    return (
                      <button
                        key={deg}
                        type="button"
                        disabled={disabled}
                        onClick={() => onSetPlesedan(deg)}
                        className="h-8 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[11px] disabled:opacity-30 hover:border-[#18181B] dark:hover:border-[#E2A875] flex items-center justify-center"
                      >
                        {useNativeFont && plesedanGlyph ? (
                          <span className="font-kridhamardawa text-base leading-none">
                            {plesedanGlyph}
                          </span>
                        ) : (
                          `^${deg}`
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {uiTab === 'simbol' && (
          <div className="space-y-4">
            {!isAngkaMode && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#0F172A] dark:text-[#E2A875]">
                  Kolotomik
                </div>
                {KOLOTOMIK_SYMBOLS.map((sym) => {
                  const fav = favoriteSymbols.includes(sym.kode);
                  return (
                    <div key={sym.kode} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleModifier(sym.kode)}
                        className="flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] flex items-center justify-between gap-2"
                      >
                        <span className="font-medium truncate">{sym.label}</span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {useNativeFont && (
                            <span className="font-kridhamardawa text-base leading-none">
                              {sym.karakterFont}
                            </span>
                          )}
                          <span className="font-mono-tabular text-[11px] text-[#526075] dark:text-[#AEA598]">
                            {sym.tombol}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteSymbol(sym.kode)}
                        aria-label={`Favoritkan ${sym.label}`}
                        className={`min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] ${
                          fav ? 'text-[#B45309] dark:text-[#E8C170]' : 'text-[#526075]/50'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {!isAngkaMode && (
              <div className="space-y-1.5 pt-2 border-t border-[#E2E6EE] dark:border-[#322D27]">
                <div className="text-[11px] font-semibold text-[#0F172A] dark:text-[#E2A875]">
                  Kendhang
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {KENDHANG_STROKES.map((k) => (
                    <button
                      key={k.kode}
                      type="button"
                      onClick={() => onInsertKendhang(k.kode)}
                      title={k.keterangan ?? k.label}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-left flex items-center justify-between gap-1"
                    >
                      <span className="font-semibold text-[11px] truncate">{k.kode}</span>
                      {useNativeFont ? (
                        <span className="font-kridhamardawa text-base leading-none shrink-0">
                          {k.karakterFont}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#526075] dark:text-[#AEA598] truncate max-w-[60px]">
                          {k.label}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className={`space-y-1.5 ${!isAngkaMode ? 'pt-2 border-t border-[#E2E6EE] dark:border-[#322D27]' : ''}`}>
              <div className="text-[11px] font-semibold text-[#0F172A] dark:text-[#E2A875]">
                Penanda &amp; Tanda Ulang
              </div>
              {PENANDA_SYMBOLS.map((p) => (
                <button
                  key={p.kode}
                  type="button"
                  onClick={() => onInsertPenanda(p.kode)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] flex items-center justify-between text-left"
                >
                  <span className="font-medium truncate">{p.label}</span>
                  <span
                    className={
                      !isAngkaMode && useNativeFont
                        ? 'font-kridhamardawa text-base leading-none'
                        : 'font-mono-tabular text-xs'
                    }
                  >
                    {p.karakterFont}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {uiTab === 'kustom' && (
          <div className="space-y-2.5">
            {onOpenCustomStudio && (
              <button
                type="button"
                onClick={onOpenCustomStudio}
                className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Studio Notasi (.npack)</span>
              </button>
            )}
            {customPacks.length === 0 && (
              <p className="text-[11px] text-[#526075] dark:text-[#AEA598] leading-relaxed">
                Belum ada paket simbol kustom. Gunakan tombol di atas untuk membuat atau mengimpor simbol sendiri.
              </p>
            )}
            {customPacks.map((pack) => (
              <div key={pack.id} className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#526075] dark:text-[#AEA598] truncate">
                  {pack.nama}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {pack.glyphs.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      disabled={!onInsertCustomGlyph}
                      onClick={() => onInsertCustomGlyph?.(pack, g.id, g.kode)}
                      title={`${g.nama}${g.shortcutKey ? ` (${g.shortcutKey})` : ''}`}
                      className="min-h-[36px] px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] flex items-center gap-1.5 text-left"
                    >
                      <svg
                        viewBox="0 0 1000 1000"
                        className="w-4 h-4 shrink-0 text-[#18181B] dark:text-[#E2A875]"
                      >
                        <path
                          d={g.svgPath}
                          fill={g.filled ? 'currentColor' : 'none'}
                          stroke={g.filled ? 'none' : 'currentColor'}
                          strokeWidth={g.strokeWidth ?? 70}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="truncate font-medium text-[11px]">{g.kode || g.nama}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tambah Instrumen / Bagian */}
      <div className="p-3 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-2">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
            Instrumen &amp; Bagian
          </span>
          {isBlendScore ? (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddSection('kepatihan')}
                className="text-[11px] font-medium text-[#18181B] dark:text-[#E2A875] hover:underline"
              >
                +Kep
              </button>
              <button
                type="button"
                onClick={() => onAddSection('angka')}
                className="text-[11px] font-medium text-[#18181B] dark:text-[#E2A875] hover:underline"
              >
                +Angka
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddSection()}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#18181B] dark:text-[#E2A875] hover:underline"
            >
              <Plus className="w-3 h-3" />
              <span>Bagian</span>
            </button>
          )}
        </div>
        <select
          defaultValue=""
          onChange={(e) => {
            if (!e.target.value) return;
            onAddInstrument(e.target.value as InstrumentType);
            e.target.value = '';
          }}
          className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
        >
          <option value="">+ Tambah Baris Instrumen...</option>
          {groupedInstruments.map((grp) => (
            <optgroup key={grp.group} label={grp.group}>
              {grp.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                  {item.twoHands ? ' (2 baris)' : ''}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {onOpenInstrumentSelector && (
          <button
            type="button"
            onClick={onOpenInstrumentSelector}
            className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-medium"
          >
            Katalog Lengkap ({FULL_INSTRUMENT_CATALOG.length}+ Instrumen)...
          </button>
        )}
      </div>
    </aside>
  );
}
