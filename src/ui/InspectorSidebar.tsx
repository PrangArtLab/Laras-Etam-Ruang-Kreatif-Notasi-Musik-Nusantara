import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  History,
  Layers,
  MessageSquare,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  CellAddress,
  CustomNotationPack,
  InstrumentTrack,
  InstrumentType,
  Laras,
  LayerNumber,
  Score,
  ScoreSection,
  ScoreVersionSnapshot,
  SistemNada,
  Token,
  ValidationIssue,
} from '../model/types';
import {
  DEFAULT_ENGRAVING_RULES,
  getCellToken,
  getEffectiveSistemNada,
} from '../model/migration';
import { formatTimeSignatureLabel, resolveEffectiveTimeSignature } from '../model/timeSignature';
import { HistoryEntry, SelectionFilterState } from '../editor/reducer';
import { createDefaultMidiConfig, getInstrumentsByGroup } from '../notasi/midiInstruments';
import { resolveCustomGlyph } from '../notasi/customNotation';

export type InspectorTab =
  | 'elemen'
  | 'partitur'
  | 'struktur'
  | 'penjelajah'
  | 'riwayat'
  | 'validasi'
  | 'tinjau';

interface InspectorSidebarProps {
  score: Score;
  activeCell: CellAddress;
  activeLayer: LayerNumber;
  selectionCount: number;
  selectionFilter: SelectionFilterState;
  past: HistoryEntry[];
  future: HistoryEntry[];
  issues: ValidationIssue[];
  snapshots: ScoreVersionSnapshot[];
  customPacks?: CustomNotationPack[];
  isOpen: boolean;
  isDrawer?: boolean;
  initialTab: InspectorTab;
  onClose: () => void;
  onUpdateScore: (patch: Partial<Score>, label?: string) => void;
  onRequestChangeLaras: (next: Laras) => void;
  onUpdateSelectedNoteProps: (patch: Partial<Token>) => void;
  onUpdateCellAkor?: (address: CellAddress, akor: string) => void;
  onOpenBiramaModal?: (scope: 'score' | 'section' | 'gatra', bagianIdx?: number) => void;
  onNudgeSelection: (dx: number, dy: number) => void;
  onTransformSelection: (kind: 'retrograde' | 'invert' | 'augment' | 'diminish') => void;
  onSwapLayers12: () => void;
  onRespaceReset: () => void;
  onSetGatraComment: (bagianIdx: number, instrumenIdx: number, gatraIdx: number, komentar: string) => void;
  onSaveSnapshot: (nama: string) => void;
  onRestoreSnapshot: (snap: ScoreVersionSnapshot) => void;
  onDeleteSnapshot: (snapId: string) => void;
  onSetSelectionFilter: (patch: Partial<SelectionFilterState>) => void;
  onSelectSimilar: (mode: 'derajat' | 'kolotomik') => void;
  onSelectAddress: (addr: CellAddress) => void;
  onJumpToHistory: (historyIndex: number) => void;
  onReorderInstrument: (bagianIdx: number, instrumenIdx: number, delta: -1 | 1) => void;
  onChangeInstrumentType: (bagianIdx: number, instrumenIdx: number, nextType: InstrumentType) => void;
  onSetInstrumentNotation: (
    bagianIdx: number,
    instrumenIdx: number,
    mode?: InstrumentTrack['notasiTampil']
  ) => void;
  onUpdateInstrumentMidiConfig?: (
    bagianIdx: number,
    instrumenIdx: number,
    patch: Partial<NonNullable<InstrumentTrack['midiConfig']>>
  ) => void;
  onRemoveInstrument: (bagianIdx: number, instrumenIdx: number) => void;
  onUpdateSectionMeta: (bagianIdx: number, patch: Partial<ScoreSection>) => void;
  onMoveSection: (bagianIdx: number, delta: -1 | 1) => void;
  onUpdateInstrumentLabel: (bagianIdx: number, instrumenIdx: number, label: string) => void;
  onAddSection: () => void;
  onAutofillKolotomik: () => void;
  onRelocateSelaKolotomik: () => void;
}

export function InspectorSidebar({
  score,
  activeCell,
  activeLayer,
  selectionCount,
  selectionFilter,
  past,
  issues,
  snapshots,
  customPacks = [],
  isOpen,
  isDrawer = false,
  initialTab,
  onClose,
  onUpdateScore,
  onRequestChangeLaras,
  onUpdateSelectedNoteProps,
  onUpdateCellAkor,
  onOpenBiramaModal,
  onNudgeSelection,
  onTransformSelection,
  onSwapLayers12,
  onRespaceReset,
  onSetGatraComment,
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onSetSelectionFilter,
  onSelectSimilar,
  onSelectAddress,
  onJumpToHistory,
  onReorderInstrument,
  onChangeInstrumentType,
  onSetInstrumentNotation,
  onUpdateInstrumentMidiConfig,
  onRemoveInstrument,
  onUpdateSectionMeta,
  onMoveSection,
  onUpdateInstrumentLabel,
  onAddSection,
  onAutofillKolotomik,
  onRelocateSelaKolotomik,
}: InspectorSidebarProps) {
  const [tab, setTab] = useState<InspectorTab>(initialTab);
  const [snapName, setSnapName] = useState('');
  const [explorerQuery, setExplorerQuery] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  if (!isOpen) return null;

  const currentSec = score.bagian[activeCell.bagianIdx];
  const currentInst = currentSec?.instrumen[activeCell.instrumenIdx];
  const currentGatra = currentInst?.gatra[activeCell.gatraIdx];
  const currentCell =
    activeCell.barisTangan === 'kiri' && currentGatra?.selKiri
      ? currentGatra.selKiri[activeCell.selIdx]
      : currentGatra?.sel[activeCell.selIdx];
  const currentToken = currentCell ? getCellToken(currentCell, activeLayer) : undefined;
  const groupedInstruments = getInstrumentsByGroup();
  const activeCustomGlyph = currentToken?.customGlyph
    ? resolveCustomGlyph(currentToken.customGlyph, customPacks, score)
    : null;

  const tabs: Array<{ id: InspectorTab; label: string }> = [
    { id: 'elemen', label: 'Elemen' },
    { id: 'partitur', label: 'Partitur' },
    { id: 'struktur', label: 'Struktur' },
    { id: 'penjelajah', label: 'Pohon' },
    { id: 'riwayat', label: `Riwayat (${past.length})` },
    { id: 'validasi', label: `Validasi (${issues.length})` },
    { id: 'tinjau', label: 'Tinjau' },
  ];

  return (
    <aside
      className={`no-print ${
        isDrawer ? 'w-full h-full' : 'w-72 border-l border-[#E2DDD4] dark:border-[#322D27]'
      } bg-white dark:bg-[#1A1815] flex flex-col overflow-hidden shrink-0 text-xs`}
    >
      <div className="px-3.5 py-2.5 border-b border-[#E2DDD4] dark:border-[#322D27] flex items-center justify-between">
        <span className="font-semibold text-[11px] uppercase tracking-wider text-[#5F584F] dark:text-[#AEA598]">
          Inspektor &amp; Alat
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup inspektor"
          className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg hover:bg-[#EFECE6] dark:hover:bg-[#25211D]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Navigasi Inspektor */}
      <div className="px-2 py-1.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex flex-wrap gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-2 py-1 rounded text-[11px] whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#7A4A2B] text-white dark:bg-[#E2A875] dark:text-[#15120F] font-semibold'
                : 'text-[#6B6257] dark:text-[#B5AB9C] hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {tab === 'elemen' && (
          <>
            <div className="rounded-lg bg-[#F0EBE2] dark:bg-[#27221C] p-2.5 space-y-1">
              <div className="font-semibold text-[11px]">
                Sel Aktif: Bagian {activeCell.bagianIdx + 1} • Gatra {activeCell.gatraIdx + 1} • Ketukan{' '}
                {activeCell.selIdx + 1}
              </div>
              <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                Lapisan L{activeLayer} • Seleksi: {selectionCount} sel
              </div>
            </div>

            {onUpdateCellAkor && currentCell && (
              <div className="space-y-1 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-3">
                <label className="space-y-1 block">
                  <span className="text-[10px] font-semibold text-[#6B6257] dark:text-[#B5AB9C]">
                    Simbol Akor Sel (C, Am7, F/G)
                  </span>
                  <input
                    type="text"
                    value={currentCell.simbolAkor ?? ''}
                    onChange={(e) => onUpdateCellAkor(activeCell, e.target.value)}
                    placeholder="Contoh: C, Dm7, G7..."
                    className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] font-semibold"
                  />
                </label>
              </div>
            )}

            {currentToken && (
              <div className="space-y-2 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-3">
                <span className="font-semibold text-[11px] block">Properti Token</span>

                {currentToken.tipe === 'nada' && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1 block">
                      <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                        Kromatik
                      </span>
                      <select
                        value={currentToken.kromatik ?? 'none'}
                        onChange={(e) =>
                          onUpdateSelectedNoteProps({
                            kromatik:
                              e.target.value === 'none'
                                ? undefined
                                : (e.target.value as 'naik' | 'turun'),
                          })
                        }
                        className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                      >
                        <option value="none">Normal</option>
                        <option value="naik">/ Naik (+½)</option>
                        <option value="turun">\ Turun (-½)</option>
                      </select>
                    </label>
                    <label className="space-y-1 block">
                      <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                        Tuplet
                      </span>
                      <select
                        value={currentToken.tuplet ? String(currentToken.tuplet) : 'none'}
                        onChange={(e) =>
                          onUpdateSelectedNoteProps({
                            tuplet:
                              e.target.value === 'none'
                                ? undefined
                                : (Number(e.target.value) as 3 | 5 | 6),
                          })
                        }
                        className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                      >
                        <option value="none">Baku</option>
                        <option value="3">Triplet (3)</option>
                        <option value="5">Quintuplet (5)</option>
                        <option value="6">Sextuplet (6)</option>
                      </select>
                    </label>
                  </div>
                )}

                {currentToken.customGlyph && (
                  <div className="rounded border border-[#DDD5C8] dark:border-[#3A342C] p-2 flex items-center justify-between gap-2 bg-[#F7F4EE] dark:bg-[#27221C]">
                    <span className="text-[11px] truncate">
                      Ornamen: {activeCustomGlyph?.nama ?? currentToken.customGlyph.glyphId}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateSelectedNoteProps({ customGlyph: undefined })}
                      className="text-[10px] text-[#A3271B] underline shrink-0"
                    >
                      Lepas
                    </button>
                  </div>
                )}

                <label className="space-y-1 block">
                  <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Posisi Kolotomik
                  </span>
                  <select
                    value={currentToken.kolotomikPosisi ?? ''}
                    onChange={(e) =>
                      onUpdateSelectedNoteProps({
                        kolotomikPosisi: (e.target.value || undefined) as Token['kolotomikPosisi'],
                      })
                    }
                    className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                  >
                    <option value="">Bawaan (Atas)</option>
                    <option value="atas">Di Atas Nada</option>
                    <option value="bawah">Di Bawah Nada</option>
                    <option value="lane">Lajur Kolotomik Khusus</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                    Catatan Elemen
                  </span>
                  <input
                    type="text"
                    value={currentToken.catatan ?? ''}
                    onChange={(e) =>
                      onUpdateSelectedNoteProps({ catatan: e.target.value || undefined })
                    }
                    placeholder="Catatan singkat..."
                    className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                  />
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(currentToken.ditandaiMerah)}
                    onChange={(e) =>
                      onUpdateSelectedNoteProps({ ditandaiMerah: e.target.checked })
                    }
                  />
                  <span>Tandai Merah (Sorotan Koreksi)</span>
                </label>
              </div>
            )}

            {/* Geser Posisi Halus (Nudge) & Transformasi */}
            <div className="space-y-2 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-3">
              <span className="font-semibold text-[11px] block">Posisi &amp; Transformasi Seleksi</span>
              <div className="grid grid-cols-4 gap-1">
                <button
                  type="button"
                  onClick={() => onNudgeSelection(-2, 0)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  ← 2px
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(2, 0)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  2px →
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(0, -2)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  ↑ 2px
                </button>
                <button
                  type="button"
                  onClick={() => onNudgeSelection(0, 2)}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  ↓ 2px
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onTransformSelection('retrograde')}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  Retrograde
                </button>
                <button
                  type="button"
                  onClick={() => onTransformSelection('invert')}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  Inversi
                </button>
                <button
                  type="button"
                  onClick={onSwapLayers12}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  <Layers className="w-3 h-3 inline mr-1" />
                  Tukar L1↔L2
                </button>
                <button
                  type="button"
                  onClick={onRespaceReset}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  Reset Posisi
                </button>
              </div>
            </div>

            {/* Filter Seleksi & Seleksi Serupa */}
            <div className="space-y-2">
              <span className="font-semibold text-[11px] block">Seleksi Serupa &amp; Filter</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectSimilar('derajat')}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  Nada Sama
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSimilar('kolotomik')}
                  className="py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                >
                  Kolotomik Sama
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                {(Object.keys(selectionFilter) as Array<keyof SelectionFilterState>).map((k) => (
                  <label key={k} className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={selectionFilter[k]}
                      onChange={(e) => onSetSelectionFilter({ [k]: e.target.checked })}
                    />
                    <span className="capitalize">{k}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'partitur' && (
          <div className="space-y-2.5">
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Judul Gending</span>
              <input
                type="text"
                value={score.judul}
                onChange={(e) => onUpdateScore({ judul: e.target.value }, 'Ubah judul')}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Subjudul</span>
              <input
                type="text"
                value={score.subjudul ?? ''}
                onChange={(e) =>
                  onUpdateScore({ subjudul: e.target.value || undefined }, 'Ubah subjudul')
                }
                placeholder="Keterangan singkat..."
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Sumber / Naskah</span>
              <input
                type="text"
                value={score.sumber ?? ''}
                onChange={(e) => onUpdateScore({ sumber: e.target.value }, 'Ubah sumber')}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Sistem Nada</span>
              <select
                value={getEffectiveSistemNada(score)}
                onChange={(e) => {
                  const next = e.target.value as SistemNada;
                  onUpdateScore({ sistemNada: next }, 'Ubah sistem nada');
                  if (next === 'slendro' || next === 'pelog') {
                    onRequestChangeLaras(next);
                  }
                }}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              >
                <option value="slendro">Laras Sléndro</option>
                <option value="pelog">Laras Pélog</option>
                <option value="diatonis_umum">Diatonis Umum (12-TET)</option>
                <option value="kustom">Embat Kustom</option>
              </select>
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Bĕntùk Gending</span>
              <select
                value={score.bentukGendhing.nama ?? 'Ladrang'}
                onChange={(e) => {
                  const nama = e.target.value;
                  const presetMap: Record<
                    string,
                    { gatraPerKenong: number; gatraPerKempul: number; gatraPerKethuk: number }
                  > = {
                    Lancaran: { gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
                    Ketawang: { gatraPerKenong: 2, gatraPerKempul: 2, gatraPerKethuk: 1 },
                    Ladrang: { gatraPerKenong: 2, gatraPerKempul: 2, gatraPerKethuk: 1 },
                    Gendhing: { gatraPerKenong: 4, gatraPerKempul: 0, gatraPerKethuk: 2 },
                    Bubaran: { gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
                    Srepegan: { gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
                  };
                  const cfg = presetMap[nama] ?? score.bentukGendhing;
                  onUpdateScore({ bentukGendhing: { nama, ...cfg } }, 'Ubah bentuk gendhing');
                }}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              >
                <option value="Lancaran">Lancaran</option>
                <option value="Ketawang">Kĕtawang</option>
                <option value="Ladrang">Ladrang</option>
                <option value="Gendhing">Gĕndhing</option>
                <option value="Bubaran">Bubaran</option>
                <option value="Srepegan">Srĕpĕgan</option>
              </select>
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Laras Induk</span>
              <select
                value={score.laras}
                onChange={(e) => onRequestChangeLaras(e.target.value as Laras)}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              >
                <option value="slendro">Sléndro</option>
                <option value="pelog">Pélog</option>
              </select>
            </label>
            <label className="space-y-1 block">
              <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">Pengarang / Penyusun</span>
              <input
                type="text"
                value={score.pengarang ?? ''}
                onChange={(e) => onUpdateScore({ pengarang: e.target.value }, 'Ubah pengarang')}
                className="w-full px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </label>

            {onOpenBiramaModal && (
              <button
                type="button"
                onClick={() => onOpenBiramaModal('score')}
                className="w-full py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-semibold"
              >
                Birama Manual ({formatTimeSignatureLabel(resolveEffectiveTimeSignature(score))})
              </button>
            )}

            <div className="space-y-1.5 pt-1 text-[11px]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={score.aturanUkiran?.tampilkanHeaderPathet ?? true}
                  onChange={(e) =>
                    onUpdateScore(
                      {
                        aturanUkiran: {
                          ...DEFAULT_ENGRAVING_RULES,
                          ...(score.aturanUkiran ?? {}),
                          tampilkanHeaderPathet: e.target.checked,
                        },
                      },
                      'Ubah tampilan header pathet'
                    )
                  }
                />
                <span>Tampilkan Header Pathet &amp; Irama</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={score.aturanUkiran?.tampilkanKreditFont ?? true}
                  onChange={(e) =>
                    onUpdateScore(
                      {
                        aturanUkiran: {
                          ...DEFAULT_ENGRAVING_RULES,
                          ...(score.aturanUkiran ?? {}),
                          tampilkanKreditFont: e.target.checked,
                        },
                      },
                      'Ubah tampilan kredit font'
                    )
                  }
                />
                <span>Tampilkan Kredit Font Kridhamardawa</span>
              </label>
            </div>

            <div className="pt-2 border-t border-[#DDD5C8] dark:border-[#3A342C] space-y-1.5">
              <button
                type="button"
                onClick={onAutofillKolotomik}
                className="w-full py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-medium"
              >
                Isi Kolotomik Sesuai Bĕntùk
              </button>
              <button
                type="button"
                onClick={onRelocateSelaKolotomik}
                className="w-full py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-medium"
              >
                Pindahkan Kolotomik dari Sela
              </button>
            </div>
          </div>
        )}

        {tab === 'struktur' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onAddSection}
              className="w-full py-1.5 rounded bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Bagian Baru</span>
            </button>
            {score.bagian.map((sec, bi) => (
              <div
                key={sec.id}
                className="rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] p-2.5 space-y-2"
              >
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={sec.label}
                    onChange={(e) => onUpdateSectionMeta(bi, { label: e.target.value })}
                    className="flex-1 px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C] font-semibold"
                  />
                  <button
                    type="button"
                    disabled={bi === 0}
                    onClick={() => onMoveSection(bi, -1)}
                    className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] disabled:opacity-30"
                    title="Naikkan bagian"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={bi === score.bagian.length - 1}
                    onClick={() => onMoveSection(bi, 1)}
                    className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] disabled:opacity-30"
                    title="Turunkan bagian"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1 text-[10px]">
                  <select
                    value={sec.sistemNada ?? ''}
                    onChange={(e) =>
                      onUpdateSectionMeta(bi, {
                        sistemNada: (e.target.value || undefined) as SistemNada | undefined,
                      })
                    }
                    className="px-1.5 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                  >
                    <option value="">Sistem: Ikut Induk</option>
                    <option value="slendro">Sléndro</option>
                    <option value="pelog">Pélog</option>
                    <option value="diatonis_umum">Diatonis 12-TET</option>
                    <option value="kustom">Embat Kustom</option>
                  </select>
                  {onOpenBiramaModal && (
                    <button
                      type="button"
                      onClick={() => onOpenBiramaModal('section', bi)}
                      className="px-1.5 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] truncate"
                    >
                      Birama:{' '}
                      {sec.biramaOverride
                        ? formatTimeSignatureLabel(sec.biramaOverride)
                        : 'Ikut Induk'}
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {sec.instrumen.map((ins, ii) => {
                    const mc = ins.midiConfig ?? createDefaultMidiConfig(ins.jenis);
                    return (
                      <div
                        key={ins.id}
                        className="rounded bg-[#F7F4EE] dark:bg-[#27221C] p-2 space-y-1.5"
                      >
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={ins.label}
                            onChange={(e) => onUpdateInstrumentLabel(bi, ii, e.target.value)}
                            className="flex-1 px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
                          />
                          <button
                            type="button"
                            disabled={ii === 0}
                            onClick={() => onReorderInstrument(bi, ii, -1)}
                            className="p-0.5 border border-[#DDD5C8] dark:border-[#3A342C] rounded disabled:opacity-30"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={ii === sec.instrumen.length - 1}
                            onClick={() => onReorderInstrument(bi, ii, 1)}
                            className="p-0.5 border border-[#DDD5C8] dark:border-[#3A342C] rounded disabled:opacity-30"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          {sec.instrumen.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onRemoveInstrument(bi, ii)}
                              className="p-0.5 text-[#A3271B]"
                              title="Hapus instrumen"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <select
                            value={ins.jenis}
                            onChange={(e) =>
                              onChangeInstrumentType(bi, ii, e.target.value as InstrumentType)
                            }
                            className="flex-1 px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[10px]"
                          >
                            {groupedInstruments.map((grp) => (
                              <optgroup key={grp.group} label={grp.group}>
                                {grp.items.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <select
                            value={ins.notasiTampil ?? ''}
                            onChange={(e) =>
                              onSetInstrumentNotation(
                                bi,
                                ii,
                                (e.target.value || undefined) as InstrumentTrack['notasiTampil']
                              )
                            }
                            className="px-1.5 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[10px]"
                          >
                            <option value="">Ikut Partitur</option>
                            <option value="kepatihan">Kepatihan</option>
                            <option value="angka">Angka</option>
                            <option value="ganda">Ganda</option>
                          </select>
                        </div>
                        {onUpdateInstrumentMidiConfig && (
                          <div className="grid grid-cols-3 gap-1 text-[9px] text-[#6B6257] dark:text-[#B5AB9C]">
                            <label className="space-y-0.5">
                              <span>GM Prog</span>
                              <input
                                type="number"
                                min={0}
                                max={127}
                                value={mc.gmProgram}
                                onChange={(e) =>
                                  onUpdateInstrumentMidiConfig(bi, ii, {
                                    gmProgram: Math.max(0, Math.min(127, Number(e.target.value) || 0)),
                                  })
                                }
                                className="w-full px-1 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span>MIDI Ch</span>
                              <input
                                type="number"
                                min={1}
                                max={16}
                                value={(mc.midiChannel ?? 0) + 1}
                                onChange={(e) =>
                                  onUpdateInstrumentMidiConfig(bi, ii, {
                                    midiChannel: Math.max(
                                      0,
                                      Math.min(15, (Number(e.target.value) || 1) - 1)
                                    ),
                                  })
                                }
                                className="w-full px-1 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] font-mono-tabular"
                              />
                            </label>
                            <label className="space-y-0.5">
                              <span>Oktaf</span>
                              <input
                                type="number"
                                min={-2}
                                max={2}
                                value={mc.octaveTranspose}
                                onChange={(e) =>
                                  onUpdateInstrumentMidiConfig(bi, ii, {
                                    octaveTranspose: Math.max(
                                      -2,
                                      Math.min(2, Number(e.target.value) || 0)
                                    ),
                                  })
                                }
                                className="w-full px-1 py-0.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] font-mono-tabular"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'penjelajah' && (
          <div className="space-y-2">
            <input
              type="text"
              value={explorerQuery}
              onChange={(e) => setExplorerQuery(e.target.value)}
              placeholder="Saring bagian / instrumen..."
              className="w-full px-2 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
            />
            {score.bagian.map((sec, bi) => {
              if (
                explorerQuery.trim() &&
                !sec.label.toLowerCase().includes(explorerQuery.trim().toLowerCase()) &&
                !sec.instrumen.some((i) =>
                  i.label.toLowerCase().includes(explorerQuery.trim().toLowerCase())
                )
              ) {
                return null;
              }
              return (
                <div key={sec.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectAddress({
                        bagianIdx: bi,
                        instrumenIdx: 0,
                        gatraIdx: 0,
                        selIdx: 0,
                        barisTangan: 'kanan',
                      })
                    }
                    className="w-full text-left font-semibold px-2 py-1 rounded bg-[#F0EBE2] dark:bg-[#27221C]"
                  >
                    {sec.label} ({sec.instrumen[0]?.gatra.length ?? 0} gatra)
                  </button>
                  <div className="pl-3 space-y-1">
                    {sec.instrumen.map((ins, ii) => (
                      <button
                        key={ins.id}
                        type="button"
                        onClick={() =>
                          onSelectAddress({
                            bagianIdx: bi,
                            instrumenIdx: ii,
                            gatraIdx: 0,
                            selIdx: 0,
                            barisTangan: 'kanan',
                          })
                        }
                        className="w-full text-left px-2 py-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C] flex items-center justify-between"
                      >
                        <span>{ins.label}</span>
                        <span className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                          {ins.gatra.length}g
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'riwayat' && (
          <div className="space-y-1.5">
            {past.length === 0 ? (
              <p className="text-[#6B6257] dark:text-[#B5AB9C]">
                Belum ada riwayat perubahan pada sesi ini.
              </p>
            ) : (
              [...past].reverse().map((entry, revIdx) => {
                const realIdx = past.length - 1 - revIdx;
                return (
                  <button
                    key={`${realIdx}-${entry.label}`}
                    type="button"
                    onClick={() => onJumpToHistory(realIdx)}
                    className="w-full text-left px-2.5 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] flex items-center gap-2"
                  >
                    <History className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    <span className="truncate flex-1">{entry.label}</span>
                  </button>
                );
              })
            )}
          </div>
        )}

        {tab === 'validasi' && (
          <div className="space-y-2">
            {issues.length === 0 ? (
              <div className="rounded-lg border border-[#2F6F4A]/40 bg-[#2F6F4A]/10 p-3 flex items-center gap-2 text-[#2F6F4A] dark:text-[#7CC79A]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Partitur rapi — tidak ada galat atau peringatan.</span>
              </div>
            ) : (
              issues.map((iss) => (
                <button
                  key={iss.id}
                  type="button"
                  onClick={() => onSelectAddress(iss.lokasi)}
                  className={`w-full text-left rounded-lg border p-2.5 space-y-1 ${
                    iss.tingkat === 'galat'
                      ? 'border-[#A3271B]/50 bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]'
                      : 'border-[#8A5A00]/40 bg-[#8A5A00]/10 text-[#8A5A00] dark:text-[#F0C070]'
                  }`}
                >
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{iss.tingkat === 'galat' ? 'Galat' : 'Peringatan'}</span>
                  </div>
                  <p className="text-[11px] leading-snug">{iss.pesan}</p>
                </button>
              ))
            )}
          </div>
        )}

        {tab === 'tinjau' && (
          <div className="space-y-3">
            {/* Komentar Gatra Aktif */}
            <div className="space-y-1.5 border-b border-[#DDD5C8] dark:border-[#3A342C] pb-3">
              <span className="font-semibold text-[11px] flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Catatan Gatra #{activeCell.gatraIdx + 1}</span>
              </span>
              <textarea
                rows={2}
                value={currentGatra?.komentar ?? ''}
                onChange={(e) =>
                  onSetGatraComment(
                    activeCell.bagianIdx,
                    activeCell.instrumenIdx,
                    activeCell.gatraIdx,
                    e.target.value
                  )
                }
                placeholder="Tambahkan catatan latihan untuk gatra ini..."
                className="w-full px-2 py-1.5 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </div>

            {/* Snapshot Versi */}
            <div className="space-y-2">
              <span className="font-semibold text-[11px] flex items-center gap-1">
                <Camera className="w-3.5 h-3.5" />
                <span>Snapshot Versi Partitur</span>
              </span>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={snapName}
                  onChange={(e) => setSnapName(e.target.value)}
                  placeholder="Nama versi..."
                  className="flex-1 px-2 py-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSaveSnapshot(
                      snapName.trim() || `Snapshot ${new Date().toLocaleTimeString('id-ID')}`
                    );
                    setSnapName('');
                  }}
                  className="px-2.5 py-1 rounded bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold"
                >
                  Simpan
                </button>
              </div>
              {snapshots.length === 0 ? (
                <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                  Belum ada snapshot untuk partitur ini.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {snapshots.map((sn) => (
                    <div
                      key={sn.id}
                      className="rounded border border-[#DDD5C8] dark:border-[#3A342C] p-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">{sn.nama}</div>
                        <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C]">
                          {new Date(sn.dibuatPada).toLocaleString('id-ID')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onRestoreSnapshot(sn)}
                          title="Pulihkan snapshot ini"
                          className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSnapshot(sn.id)}
                          title="Hapus snapshot"
                          className="p-1 rounded border border-[#DDD5C8] dark:border-[#3A342C] text-[#A3271B]"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
