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

  const visibleTabs: Array<[KeypadLayoutId, string]> = isAngkaMode
    ? [
        ['nada', 'Nada'],
        ['penanda', 'Penanda'],
        ['kustom', 'Kustom'],
      ]
    : [
        ['nada', 'Nada'],
        ['kolotomik', 'Kolotmk'],
        ['kendhang', 'Kendhng'],
        ['penanda', 'Penanda'],
        ['kustom', 'Kustom'],
      ];

  const effectiveTab: KeypadLayoutId = visibleTabs.some(([id]) => id === keypadLayout)
    ? keypadLayout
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
          className="p-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="flex flex-col gap-1">
          {([1, 2, 3, 4, 5, 6, 7] as const).map((deg) => {
            const disabled = disable4And7 && (deg === 4 || deg === 7);
            return (
              <button
                key={deg}
                type="button"
                disabled={disabled}
                onClick={() => onInsertNote(deg, 0)}
                className="w-9 h-8 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-bold disabled:opacity-30 hover:border-[#18181B]"
              >
                {deg}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onInsertSela}
            title={isAngkaMode ? 'Diam (0)' : 'Sela (.)'}
            className="w-9 h-8 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-bold hover:border-[#18181B]"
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
        <span className="font-semibold text-[11px] uppercase tracking-wider text-[#526075] dark:text-[#AEA598]">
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
      <div className="p-3 border-b border-[#E2E6EE] dark:border-[#3A342C] space-y-2">
        {onChangeSistemNada && (
          <label className="space-y-1 block">
            <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">
              {isAngkaMode ? 'Tangga Nada' : 'Sistem Nada'}
            </span>
            <select
              value={effectiveSistem}
              onChange={(e) => onChangeSistemNada(e.target.value as SistemNada)}
              className="w-full px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C] text-[11px]"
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
                <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">Laras</span>
                <select
                  value={laras}
                  onChange={(e) => onChangeLaras(e.target.value as Laras)}
                  className="w-full px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C] text-[11px]"
                >
                  <option value="slendro">Sléndro</option>
                  <option value="pelog">Pélog</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">Pathet</span>
                <select
                  value={pathet}
                  onChange={(e) => onChangePathet(e.target.value as Pathet)}
                  className="w-full px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C] text-[11px]"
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
              <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">Irama</span>
              <select
                value={irama}
                onChange={(e) => onChangeIrama(e.target.value as Irama)}
                className="w-full px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C] text-[11px]"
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

      {/* Tab Sub-Keypad */}
      <div className="px-2 pt-2.5 flex flex-wrap items-center gap-0.5 border-b border-[#E2E6EE] dark:border-[#3A342C]">
        {visibleTabs.map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => onChangeKeypadLayout(id)}
            className={`px-1.5 py-1 text-[10px] rounded-t border-b-2 transition-colors whitespace-nowrap ${
              effectiveTab === id
                ? 'border-[#18181B] dark:border-[#E2A875] font-semibold text-[#18181B] dark:text-[#E2A875]'
                : 'border-transparent text-[#526075] dark:text-[#B5AB9C]'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="p-3 space-y-3 flex-1">
        {(pendingSequence || pendingModifiers.length > 0 || (!isAngkaMode && pendingPlesedan)) && (
          <div className="rounded bg-[#18181B]/10 border border-[#18181B]/30 px-2.5 py-1.5 text-[11px] text-[#18181B] dark:text-[#E2A875]">
            Antrian: {pendingSequence ? `Seq ${pendingSequence}→` : ''}
            {!isAngkaMode && pendingPlesedan ? `Plèsèdan ${pendingPlesedan} ` : ''}
            {pendingModifiers.join('+')}
          </div>
        )}

        {effectiveTab === 'nada' && (
          <>
            {/* Mode durasi & Kunci Durasi */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-[#526075] dark:text-[#B5AB9C]">
                <span>Mode Durasi ({isAngkaMode ? 'Not Angka' : 'Kepatihan'})</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeModeInputDurasi(
                      modeInputDurasi === 'durasiSebelumNada'
                        ? 'nadaSebelumDurasi'
                        : 'durasiSebelumNada'
                    )
                  }
                  className="underline text-[#18181B] dark:text-[#E2A875]"
                >
                  {modeInputDurasi === 'durasiSebelumNada' ? 'Durasi→Nada' : 'Nada→Durasi'}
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
                    className={`py-1 rounded border text-[10px] font-medium ${
                      lockedDuration === code
                        ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                        : 'border-[#E2E6EE] dark:border-[#3A342C]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* Lapisan Suara */}
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] mr-1">Lapisan:</span>
              {([1, 2, 3, 4] as LayerNumber[]).map((ly) => (
                <button
                  key={ly}
                  type="button"
                  onClick={() => onChangeLayer(ly)}
                  className={`flex-1 py-1 rounded border text-[11px] font-semibold ${
                    activeLayer === ly
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                      : 'border-[#E2E6EE] dark:border-[#3A342C]'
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
                <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">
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
                        className="h-7 rounded border border-[#E2E6EE] dark:border-[#3A342C] font-bold hover:border-[#18181B] disabled:opacity-30 flex items-center justify-center"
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
            <div className="grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={onInsertSela}
                className="py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] font-semibold"
              >
                {isAngkaMode ? '0 Diam' : '. Sela'}
              </button>
              <button
                type="button"
                onClick={onInsertPerpanjangan}
                className="py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] font-semibold"
              >
                - Tarik
              </button>
              {isAngkaMode ? (
                onToggleTitik ? (
                  <button
                    type="button"
                    onClick={onToggleTitik}
                    className="py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] font-semibold"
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
                  className="py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] font-semibold"
                >
                  / Kmpy
                </button>
              )}
            </div>

            {isAngkaMode && onToggleKromatik && (
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => onToggleKromatik('naik')}
                  className="py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-[10px] font-semibold"
                >
                  / Naik
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('turun')}
                  className="py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-[10px] font-semibold"
                >
                  \ Turun
                </button>
                <button
                  type="button"
                  onClick={() => onToggleKromatik('pugar')}
                  className="py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-[10px] font-semibold"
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
                  className="py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-[11px] font-medium"
                >
                  {m === 'U2' ? 'Ulang×2' : m}
                </button>
              ))}
            </div>

            {/* Plèsèdan 1-7 hanya di Kepatihan */}
            {!isAngkaMode && (
              <div className="space-y-1">
                <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block">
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
                        className="h-6 rounded border border-[#E2E6EE] dark:border-[#3A342C] text-[10px] disabled:opacity-30 hover:border-[#18181B] flex items-center justify-center"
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
              </div>
            )}
          </>
        )}

        {effectiveTab === 'kolotomik' && !isAngkaMode && (
          <div className="space-y-1.5">
            {KOLOTOMIK_SYMBOLS.map((sym) => {
              const fav = favoriteSymbols.includes(sym.kode);
              return (
                <div key={sym.kode} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleModifier(sym.kode)}
                    className="flex-1 px-2.5 py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center justify-between gap-2"
                  >
                    <span className="font-medium truncate">{sym.label}</span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {useNativeFont && (
                        <span className="font-kridhamardawa text-base leading-none">
                          {sym.karakterFont}
                        </span>
                      )}
                      <span className="font-mono-tabular text-[10px] text-[#526075] dark:text-[#B5AB9C]">
                        {sym.tombol}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteSymbol(sym.kode)}
                    aria-label={`Favoritkan ${sym.label}`}
                    className={`p-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] ${
                      fav ? 'text-[#B45309] dark:text-[#E8C170]' : 'text-[#526075]/50'
                    }`}
                  >
                    <Star className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {effectiveTab === 'kendhang' && !isAngkaMode && (
          <div className="grid grid-cols-2 gap-1">
            {KENDHANG_STROKES.map((k) => (
              <button
                key={k.kode}
                type="button"
                onClick={() => onInsertKendhang(k.kode)}
                title={k.keterangan ?? k.label}
                className="px-2 py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-left flex items-center justify-between gap-1"
              >
                <span className="font-semibold text-[11px] truncate">{k.kode}</span>
                {useNativeFont ? (
                  <span className="font-kridhamardawa text-base leading-none shrink-0">
                    {k.karakterFont}
                  </span>
                ) : (
                  <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] truncate max-w-[60px]">
                    {k.label}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'penanda' && (
          <div className="space-y-1.5">
            {PENANDA_SYMBOLS.map((p) => (
              <button
                key={p.kode}
                type="button"
                onClick={() => onInsertPenanda(p.kode)}
                className="w-full px-2.5 py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center justify-between text-left"
              >
                <span className="font-medium truncate">{p.label}</span>
                <span
                  className={
                    !isAngkaMode && useNativeFont
                      ? 'font-kridhamardawa text-base leading-none'
                      : 'font-mono-tabular text-[11px]'
                  }
                >
                  {p.karakterFont}
                </span>
              </button>
            ))}
          </div>
        )}

        {effectiveTab === 'kustom' && (
          <div className="space-y-2">
            {onOpenCustomStudio && (
              <button
                type="button"
                onClick={onOpenCustomStudio}
                className="w-full py-1.5 px-2.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Buka Studio Notasi (.npack)</span>
              </button>
            )}
            {customPacks.map((pack) => (
              <div key={pack.id} className="space-y-1">
                <div className="text-[10px] font-semibold text-[#526075] dark:text-[#B5AB9C] truncate">
                  {pack.nama}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {pack.glyphs.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      disabled={!onInsertCustomGlyph}
                      onClick={() => onInsertCustomGlyph?.(pack, g.id, g.kode)}
                      title={`${g.nama}${g.shortcutKey ? ` (${g.shortcutKey})` : ''}`}
                      className="px-2 py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5 text-left"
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
                      <span className="truncate font-medium text-[10px]">{g.kode || g.nama}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tambah Instrumen / Bagian */}
      <div className="p-3 border-t border-[#E2E6EE] dark:border-[#3A342C] space-y-2">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#526075] dark:text-[#B5AB9C]">
            Instrumen &amp; Bagian
          </span>
          {isBlendScore ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAddSection('kepatihan')}
                className="text-[10px] font-medium text-[#18181B] dark:text-[#E2A875] hover:underline"
              >
                +Kep
              </button>
              <button
                type="button"
                onClick={() => onAddSection('angka')}
                className="text-[10px] font-medium text-[#18181B] dark:text-[#E2A875] hover:underline"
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
          className="w-full px-2 py-1.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C] text-[11px]"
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
            className="w-full py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] text-[10px] font-medium"
          >
            Jelajahi Katalog Lengkap ({FULL_INSTRUMENT_CATALOG.length}+ Instrumen)...
          </button>
        )}
      </div>
    </aside>
  );
}
