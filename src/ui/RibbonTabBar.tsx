import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Eye,
  FilePlus2,
  FlipHorizontal2,
  HelpCircle,
  Keyboard,
  Layers,
  Maximize2,
  Mic2,
  Music,
  PanelRight,
  Pin,
  Play,
  Plus,
  Redo2,
  Scissors,
  Search,
  Sliders,
  Sparkles,
  Square,
  Type,
  Undo2,
  Wand2,
} from 'lucide-react';
import {
  DeskTexture,
  LayerNumber,
  NotationMode,
  Score,
} from '../model/types';
import { resolveNotationContext } from '../model/notationContext';
import { PAPER_OPTIONS } from '../model/paper';
import { formatShortcutForOS } from '../notasi/platform';
import { CanvasViewMode } from '../render/ScoreCanvas';
import { FULL_INSTRUMENT_CATALOG } from '../audio/instrumentCatalog';

type RibbonTabId =
  | 'beranda'
  | 'nada'
  | 'gatra'
  | 'kolotomik'
  | 'tataLetak'
  | 'tampilan'
  | 'putar'
  | 'alat';

interface RibbonTabBarProps {
  score: Score;
  activeSectionIdx?: number;
  activeInputMode: NotationMode;
  activeLayer: LayerNumber;
  canUndo: boolean;
  canRedo: boolean;
  pasteMode: 'overwrite' | 'insert';
  viewMode: CanvasViewMode;
  zoomPercent: number;
  focusMode: boolean;
  inspectorOpen: boolean;
  isPlaying: boolean;
  midiConnected: boolean;
  macroRecording: boolean;
  hasMacros: boolean;
  layerFilter: 'all' | LayerNumber;
  hideEmptyTracks: boolean;
  showVirtualKeyboard: boolean;
  navigatorOpen: boolean;
  showHandles: boolean;
  deskTexture: DeskTexture;
  pinnedActions: string[];
  onTogglePinAction: (id: string) => void;
  onOpenQuickStart: () => void;
  onOpenEngraving: () => void;
  onToggleNavigator: () => void;
  onToggleShowHandles: () => void;
  onChangeDeskTexture: (d: DeskTexture) => void;
  onOpenWorksheet: () => void;
  onChangeNotasi: (mode: NotationMode) => void;
  onChangeInputAktif: (inp: 'angka' | 'kepatihan') => void;
  onChangeLayer: (layer: LayerNumber) => void;
  onChangeLayerFilter: (filter: 'all' | LayerNumber) => void;
  onToggleHideEmptyTracks: () => void;
  onToggleVirtualKeyboard: () => void;
  onSwapLayers12: () => void;
  onTransformSelection: (kind: 'retrograde' | 'invert' | 'augment' | 'diminish') => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onTogglePasteMode: () => void;
  onShiftOctave: (delta: -1 | 1) => void;
  onTranspose: (step: number) => void;
  onToggleWebMidi: () => void;
  onInsertGatraAfter: () => void;
  onInsertGatraBefore: () => void;
  onDuplicateGatra: () => void;
  onToggleBreak: (kind: 'system' | 'page') => void;
  onAddSection: (notasi?: 'kepatihan' | 'angka' | 'ganda') => void;
  onAutofillKolotomik: () => void;
  onRelocateSelaKolotomik: () => void;
  onOpenInsertText: (jenis: 'staf' | 'sistem') => void;
  onUpdateScore: (patch: Partial<Score>, label?: string) => void;
  onChangeViewMode: (mode: CanvasViewMode) => void;
  onChangeZoom: (pct: number) => void;
  onFitWidth?: () => void;
  onFitPage?: () => void;
  onToggleFocusMode: () => void;
  onToggleInspector: () => void;
  onOpenGotoGatra: () => void;
  onPlayFromStart: () => void;
  onPlayFromActiveGatra: () => void;
  onPlaySelection: () => void;
  onStop: () => void;
  onOpenMixer: () => void;
  onOpenPerangkat: () => void;
  onOpenPlaybackDictionary: () => void;
  onOpenFindReplace: () => void;
  onOpenCommandSearch: () => void;
  onOpenMotifLibrary: () => void;
  onOpenClipboardImport: () => void;
  onImportMidiFile: (file: File) => void;
  onToggleMacroRecord: () => void;
  onOpenMacros: () => void;
  onOpenShortcuts: () => void;
  onOpenHelp: () => void;
  onStartTour: () => void;
  onOpenBirama?: () => void;
  onOpenInstrumentSelector?: () => void;
  onOpenCustomStudio?: () => void;
  onExportNeutralAngkaJson?: () => void;
}

export function RibbonTabBar(props: RibbonTabBarProps) {
  const [activeTab, setActiveTab] = useState<RibbonTabId>('beranda');
  const [mobileBodyCollapsed, setMobileBodyCollapsed] = useState(false);
  const midiFileRef = useRef<HTMLInputElement>(null);

  const ctx = resolveNotationContext(props.score, props.activeSectionIdx ?? 0);

  useEffect(() => {
    if (props.score.notasi === 'angka' && activeTab === 'kolotomik') {
      setActiveTab('beranda');
    }
  }, [props.score.notasi, activeTab]);

  const ribbonTabs: Array<{ id: RibbonTabId; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'nada', label: 'Nada' },
    { id: 'gatra', label: ctx.terms.unitSingular },
    ...(props.score.notasi !== 'angka'
      ? [
          {
            id: 'kolotomik' as RibbonTabId,
            label:
              ctx.isBlendScore && ctx.isAngka
                ? 'Teks & Ekspresi'
                : 'Kolotomik & Cakepan',
          },
        ]
      : []),
    { id: 'tataLetak', label: 'Tata Letak' },
    { id: 'tampilan', label: 'Tampilan' },
    { id: 'putar', label: 'Putar' },
    { id: 'alat', label: 'Alat' },
  ];

  const btnCls =
    'inline-flex items-center gap-1 min-h-[34px] sm:min-h-[30px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] text-[11px] font-medium whitespace-nowrap shrink-0 disabled:opacity-45';
  const activeBtnCls =
    'inline-flex items-center gap-1 min-h-[34px] sm:min-h-[30px] px-2.5 py-1 rounded-lg border border-[#18181B] bg-[#18181B] text-white dark:border-[#E2A875] dark:bg-[#E2A875] dark:text-[#11100E] text-[11px] font-semibold whitespace-nowrap shrink-0';

  const quickDefs: Array<{ id: string; label: string; run: () => void }> = [
    { id: 'undo', label: 'Urung', run: props.onUndo },
    { id: 'redo', label: 'Ulang', run: props.onRedo },
    { id: 'copy', label: 'Salin', run: props.onCopy },
    { id: 'paste', label: 'Tempel', run: props.onPaste },
    { id: 'addGatra', label: `+${ctx.terms.unitSingular}`, run: props.onInsertGatraAfter },
    ...(props.score.notasi !== 'angka'
      ? [{ id: 'autofill', label: 'Isi Kolotomik', run: props.onAutofillKolotomik }]
      : []),
    { id: 'mixer', label: 'Mixer', run: props.onOpenMixer },
  ];

  const pinButton = (id: string) => {
    const pinned = props.pinnedActions.includes(id);
    return (
      <button
        type="button"
        onClick={() => props.onTogglePinAction(id)}
        title={pinned ? 'Lepas pin dari bilah cepat' : 'Sematkan ke bilah cepat'}
        className={`p-0.5 rounded ${
          pinned
            ? 'text-[#18181B] dark:text-[#E2A875]'
            : 'text-[#526075]/50 hover:text-[#18181B]'
        }`}
      >
        <Pin className="w-3 h-3" />
      </button>
    );
  };

  return (
    <div className="no-print bg-[#EEF1F6] dark:bg-[#25211D] border-b border-[#E2E6EE] dark:border-[#322D27] px-3 md:px-5 shrink-0">
      {/* Baris Tab + Bilah Aksi Cepat Disematkan */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div role="tablist" aria-label="Pita Alat Editor" className="flex items-center gap-0.5 overflow-x-auto min-w-0">
          {ribbonTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => {
                setActiveTab(t.id);
                setMobileBodyCollapsed(false);
              }}
              className={`min-h-[34px] md:min-h-0 px-3 py-1.5 text-xs rounded-t-lg whitespace-nowrap shrink-0 transition-colors ${
                activeTab === t.id
                  ? 'bg-white dark:bg-[#1A1815] font-semibold text-[#18181B] dark:text-[#E2A875] border-t border-x border-[#E2E6EE] dark:border-[#322D27]'
                  : 'text-[#526075] dark:text-[#AEA598] hover:text-[#0F172A] dark:hover:text-[#F3EFE8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 pb-1 shrink-0">
          {quickDefs
            .filter((q) => props.pinnedActions.includes(q.id))
            .map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={q.run}
                className="hidden xl:inline-flex px-2 py-0.5 rounded-lg bg-white/80 dark:bg-[#1A1815] border border-[#E2E6EE] dark:border-[#322D27] text-[11px] hover:border-[#18181B] whitespace-nowrap"
              >
                {q.label}
              </button>
            ))}
          <button
            type="button"
            onClick={props.onOpenCommandSearch}
            aria-label="Cari Perintah"
            title={`Cari Perintah (${formatShortcutForOS('Ctrl+P')})`}
            className="inline-flex items-center gap-1 min-h-[32px] xl:min-h-0 px-2.5 py-0.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-[11px] text-[#526075] dark:text-[#AEA598] hover:border-[#18181B] whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5 xl:w-3 xl:h-3" />
            <span className="hidden xl:inline">Cari Perintah ({formatShortcutForOS('Ctrl+P')})</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileBodyCollapsed((v) => !v)}
            aria-label={mobileBodyCollapsed ? 'Tampilkan isi pita alat' : 'Lipat isi pita alat'}
            title={mobileBodyCollapsed ? 'Tampilkan pita alat' : 'Lipat pita alat'}
            className="md:hidden inline-flex items-center justify-center min-h-[32px] min-w-[32px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-[#526075] dark:text-[#AEA598]"
          >
            {mobileBodyCollapsed ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Isi Pita Sesuai Tab */}
      <div
        className={`${
          mobileBodyCollapsed ? 'hidden md:flex' : 'flex'
        } bg-white dark:bg-[#1A1815] border-t border-[#E2E6EE] dark:border-[#322D27] -mx-3 md:-mx-5 px-3 md:px-5 py-2 items-center gap-2 overflow-x-auto`}
      >
        {activeTab === 'beranda' && (
          <>
            <button type="button" onClick={props.onOpenQuickStart} className={btnCls}>
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Mulai Cepat / Baru</span>
            </button>
            <div className="flex items-center gap-1">
              <button type="button" onClick={props.onUndo} disabled={!props.canUndo} className={btnCls}>
                <Undo2 className="w-3.5 h-3.5" />
                <span>Urung</span>
              </button>
              {pinButton('undo')}
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={props.onRedo} disabled={!props.canRedo} className={btnCls}>
                <Redo2 className="w-3.5 h-3.5" />
                <span>Ulang</span>
              </button>
              {pinButton('redo')}
            </div>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <button type="button" onClick={props.onCopy} className={btnCls}>
              <Copy className="w-3.5 h-3.5" />
              <span>Salin</span>
            </button>
            <button type="button" onClick={props.onCut} className={btnCls}>
              <Scissors className="w-3.5 h-3.5" />
              <span>Potong</span>
            </button>
            <button type="button" onClick={props.onPaste} className={btnCls}>
              <span>Tempel ({props.pasteMode === 'overwrite' ? 'Timpa' : 'Sisip'})</span>
            </button>
            <button type="button" onClick={props.onTogglePasteMode} className={btnCls}>
              <span>Mode Tempel</span>
            </button>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <div className="inline-flex rounded border border-[#E2E6EE] dark:border-[#3A342C] overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => props.onChangeNotasi('kepatihan')}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  props.score.notasi === 'kepatihan'
                    ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Kepatihan
              </button>
              <button
                type="button"
                onClick={() => props.onChangeNotasi('angka')}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  props.score.notasi === 'angka'
                    ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Angka
              </button>
              <button
                type="button"
                onClick={() => props.onChangeNotasi('gabungan')}
                className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                  ctx.isBlendScore
                    ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'bg-white dark:bg-[#1E1A16]'
                }`}
              >
                Blend
              </button>
            </div>
            {props.onOpenBirama && props.score.notasi !== 'kepatihan' && (ctx.features.showBiramaBarat || ctx.isBlendScore) && (
              <button type="button" onClick={props.onOpenBirama} className={btnCls}>
                <Music className="w-3.5 h-3.5" />
                <span>Birama ({props.score.birama})</span>
              </button>
            )}
            {props.onOpenInstrumentSelector && (
              <button type="button" onClick={props.onOpenInstrumentSelector} className={btnCls}>
                <Plus className="w-3.5 h-3.5" />
                <span>Katalog {FULL_INSTRUMENT_CATALOG.length}+ Instrumen</span>
              </button>
            )}
            {props.onOpenCustomStudio && (
              <button type="button" onClick={props.onOpenCustomStudio} className={btnCls}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Simbol Kustom (.npack)</span>
              </button>
            )}
          </>
        )}

        {activeTab === 'nada' && (
          <>
            {ctx.features.showBothInputPads ? (
              <div className="inline-flex items-center gap-1 shrink-0">
                <span className="text-[11px] text-[#526075] dark:text-[#B5AB9C]">Input:</span>
                <button
                  type="button"
                  onClick={() => props.onChangeInputAktif('kepatihan')}
                  className={props.activeInputMode === 'kepatihan' ? activeBtnCls : btnCls}
                >
                  Papan Kepatihan
                </button>
                <button
                  type="button"
                  onClick={() => props.onChangeInputAktif('angka')}
                  className={props.activeInputMode === 'angka' ? activeBtnCls : btnCls}
                >
                  Papan Angka
                </button>
              </div>
            ) : (
              <span className="text-[11px] font-medium text-[#526075] dark:text-[#B5AB9C] whitespace-nowrap shrink-0">
                Mode: {ctx.isKepatihan ? 'Kepatihan' : 'Not Angka'}
              </span>
            )}
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <div className="inline-flex items-center gap-1 shrink-0">
              <Layers className="w-3.5 h-3.5 text-[#526075]" />
              {([1, 2, 3, 4] as LayerNumber[]).map((ly) => (
                <button
                  key={ly}
                  type="button"
                  onClick={() => props.onChangeLayer(ly)}
                  className={props.activeLayer === ly ? activeBtnCls : btnCls}
                >
                  L{ly}
                </button>
              ))}
              <button type="button" onClick={props.onSwapLayers12} className={btnCls}>
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Tukar L1↔L2</span>
              </button>
            </div>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <button type="button" onClick={() => props.onShiftOctave(1)} className={btnCls}>
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Oktaf +1</span>
            </button>
            <button type="button" onClick={() => props.onShiftOctave(-1)} className={btnCls}>
              <span>Oktaf -1</span>
            </button>
            <button type="button" onClick={() => props.onTranspose(1)} className={btnCls}>
              <span>Transposisi +1</span>
            </button>
            <button type="button" onClick={() => props.onTranspose(-1)} className={btnCls}>
              <span>Transposisi -1</span>
            </button>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <button
              type="button"
              onClick={() => props.onTransformSelection('retrograde')}
              className={btnCls}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              <span>Retrograde</span>
            </button>
            <button
              type="button"
              onClick={() => props.onTransformSelection('invert')}
              className={btnCls}
            >
              <span>Inversi</span>
            </button>
            <button
              type="button"
              onClick={props.onToggleVirtualKeyboard}
              className={props.showVirtualKeyboard ? activeBtnCls : btnCls}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Papan Nada Floating</span>
            </button>
            <button
              type="button"
              onClick={props.onToggleWebMidi}
              className={props.midiConnected ? activeBtnCls : btnCls}
            >
              <Music className="w-3.5 h-3.5" />
              <span>{props.midiConnected ? 'MIDI Terhubung' : 'Hubungkan MIDI'}</span>
            </button>
          </>
        )}

        {activeTab === 'gatra' && (
          <>
            <div className="flex items-center gap-1">
              <button type="button" onClick={props.onInsertGatraAfter} className={btnCls}>
                <Plus className="w-3.5 h-3.5" />
                <span>Sisipkan {ctx.terms.unitSingular} Sesudah</span>
              </button>
              {pinButton('addGatra')}
            </div>
            <button type="button" onClick={props.onInsertGatraBefore} className={btnCls}>
              <span>Sisipkan {ctx.terms.unitSingular} Sebelum</span>
            </button>
            <button type="button" onClick={props.onDuplicateGatra} className={btnCls}>
              <Copy className="w-3.5 h-3.5" />
              <span>Gandakan {ctx.terms.unitSingular}</span>
            </button>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <button type="button" onClick={() => props.onToggleBreak('system')} className={btnCls}>
              <span>Pindah Baris (System Break)</span>
            </button>
            <button type="button" onClick={() => props.onToggleBreak('page')} className={btnCls}>
              <span>Pindah Halaman (Page Break)</span>
            </button>
            {ctx.isBlendScore ? (
              <>
                <button
                  type="button"
                  onClick={() => props.onAddSection('kepatihan')}
                  className={btnCls}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Bagian Kepatihan</span>
                </button>
                <button
                  type="button"
                  onClick={() => props.onAddSection('angka')}
                  className={btnCls}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Bagian Angka</span>
                </button>
              </>
            ) : (
              <button type="button" onClick={() => props.onAddSection()} className={btnCls}>
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Bagian</span>
              </button>
            )}
          </>
        )}

        {activeTab === 'kolotomik' && (
          <>
            {ctx.features.showKolotomik && (
              <>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={props.onAutofillKolotomik} className={btnCls}>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Isi Kolotomik Sesuai Bĕntùk</span>
                  </button>
                  {pinButton('autofill')}
                </div>
                <button type="button" onClick={props.onRelocateSelaKolotomik} className={btnCls}>
                  <span>Pindahkan Kolotomik dari Sela</span>
                </button>
                <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
              </>
            )}
            <button type="button" onClick={() => props.onOpenInsertText('staf')} className={btnCls}>
              <Type className="w-3.5 h-3.5" />
              <span>Teks Instrumen / Ekspresi</span>
            </button>
            <button type="button" onClick={() => props.onOpenInsertText('sistem')} className={btnCls}>
              <Mic2 className="w-3.5 h-3.5" />
              <span>Teks Sistem / Tanda Tempo</span>
            </button>
          </>
        )}

        {activeTab === 'tataLetak' && (
          <>
            <button type="button" onClick={props.onOpenEngraving} className={btnCls}>
              <Sliders className="w-3.5 h-3.5" />
              <span>Aturan Ukiran &amp; House Style</span>
            </button>
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>Kertas:</span>
              <select
                value={props.score.kertas}
                onChange={(e) =>
                  props.onUpdateScore(
                    { kertas: e.target.value as Score['kertas'] },
                    'Ubah kertas'
                  )
                }
                className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
              >
                {PAPER_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>Orientasi:</span>
              <select
                value={props.score.orientasi ?? 'portrait'}
                onChange={(e) =>
                  props.onUpdateScore(
                    { orientasi: e.target.value as 'portrait' | 'landscape' },
                    'Ubah orientasi kertas'
                  )
                }
                className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
              >
                <option value="portrait">Potret</option>
                <option value="landscape">Lanskap</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>Margin (mm):</span>
              <input
                type="number"
                min={8}
                max={35}
                value={props.score.marginMm ?? 15}
                onChange={(e) =>
                  props.onUpdateScore(
                    { marginMm: Math.max(8, Math.min(35, Number(e.target.value) || 15)) },
                    'Ubah margin kertas'
                  )
                }
                className="w-14 px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px] font-mono-tabular"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                props.onUpdateScore(
                  { tampilkanGarisMargin: props.score.tampilkanGarisMargin === false },
                  'Ubah tampilan garis margin'
                )
              }
              className={props.score.tampilkanGarisMargin !== false ? activeBtnCls : btnCls}
            >
              <span>Garis Margin</span>
            </button>
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>{ctx.isBlendScore ? 'Gatra/Birama per Baris:' : `${ctx.terms.unitSingular}/Baris:`}</span>
              <input
                type="number"
                min={2}
                max={8}
                value={props.score.gatraPerBaris}
                onChange={(e) =>
                  props.onUpdateScore(
                    { gatraPerBaris: Math.max(2, Math.min(8, Number(e.target.value) || 4)) },
                    'Ubah satuan per baris'
                  )
                }
                className="w-14 px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
              />
            </label>
            <button
              type="button"
              onClick={props.onToggleHideEmptyTracks}
              className={props.hideEmptyTracks ? activeBtnCls : btnCls}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Sembunyikan Baris Kosong</span>
            </button>
          </>
        )}

        {activeTab === 'tampilan' && (
          <>
            {(
              [
                ['page', 'Halaman'],
                ['continuous', 'Kontinu'],
                ['panorama', 'Panorama'],
                ['parts', 'Per Instrumen'],
              ] as Array<[CanvasViewMode, string]>
            ).map(([m, lbl]) => (
              <button
                key={m}
                type="button"
                onClick={() => props.onChangeViewMode(m)}
                className={props.viewMode === m ? activeBtnCls : btnCls}
              >
                {lbl}
              </button>
            ))}
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <label className="inline-flex items-center gap-1.5 text-[11px] shrink-0">
              <span>Zoom:</span>
              <input
                type="range"
                min={35}
                max={200}
                step={5}
                value={props.zoomPercent}
                onChange={(e) => props.onChangeZoom(Number(e.target.value))}
                className="w-20 accent-[#18181B]"
              />
              <input
                type="number"
                min={35}
                max={200}
                step={5}
                aria-label="Persentase Zoom"
                value={props.zoomPercent}
                onChange={(e) =>
                  props.onChangeZoom(Math.max(35, Math.min(200, Number(e.target.value) || 100)))
                }
                className="w-14 px-1.5 py-0.5 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px] font-mono-tabular"
              />
              <span className="text-[10px]">%</span>
            </label>
            {props.onFitWidth && (
              <button type="button" onClick={props.onFitWidth} className={btnCls}>
                <span>Pas Lebar</span>
              </button>
            )}
            {props.onFitPage && (
              <button type="button" onClick={props.onFitPage} className={btnCls}>
                <span>Pas Halaman</span>
              </button>
            )}
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>Lapisan:</span>
              <select
                value={props.layerFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  props.onChangeLayerFilter(val === 'all' ? 'all' : (Number(val) as LayerNumber));
                }}
                className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
              >
                <option value="all">Semua Lapisan</option>
                <option value="1">Hanya L1</option>
                <option value="2">Hanya L2</option>
                <option value="3">Hanya L3</option>
                <option value="4">Hanya L4</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1 text-[11px] shrink-0">
              <span>Meja:</span>
              <select
                value={props.deskTexture}
                onChange={(e) => props.onChangeDeskTexture(e.target.value as DeskTexture)}
                className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] text-[11px]"
              >
                <option value="klasik">Klasik</option>
                <option value="kertas">Kertas Hangat</option>
                <option value="kayu">Kayu Jati</option>
                <option value="gelap">Gelap</option>
              </select>
            </label>
            <button
              type="button"
              onClick={props.onToggleShowHandles}
              className={props.showHandles ? activeBtnCls : btnCls}
            >
              <span>Penanda Jeda</span>
            </button>
            <button
              type="button"
              onClick={props.onToggleNavigator}
              className={props.navigatorOpen ? activeBtnCls : btnCls}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Navigator</span>
            </button>
            <button
              type="button"
              onClick={props.onToggleInspector}
              className={props.inspectorOpen ? activeBtnCls : btnCls}
            >
              <PanelRight className="w-3.5 h-3.5" />
              <span>Inspektor</span>
            </button>
            <button
              type="button"
              onClick={props.onToggleFocusMode}
              className={props.focusMode ? activeBtnCls : btnCls}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fokus (F11)</span>
            </button>
          </>
        )}

        {activeTab === 'putar' && (
          <>
            <button type="button" onClick={props.onPlayFromStart} className={activeBtnCls}>
              <Play className="w-3.5 h-3.5" />
              <span>{props.isPlaying ? 'Jeda' : 'Putar'}</span>
            </button>
            <button type="button" onClick={props.onPlayFromActiveGatra} className={btnCls}>
              <span>Putar dari {ctx.terms.unitSingular} Aktif</span>
            </button>
            <button type="button" onClick={props.onPlaySelection} className={btnCls}>
              <span>Putar Seleksi</span>
            </button>
            <button type="button" onClick={props.onStop} className={btnCls}>
              <Square className="w-3.5 h-3.5" />
              <span>Hentikan</span>
            </button>
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <div className="flex items-center gap-1">
              <button type="button" onClick={props.onOpenMixer} className={btnCls}>
                <Sliders className="w-3.5 h-3.5" />
                <span>Mixer 8-Kanal</span>
              </button>
              {pinButton('mixer')}
            </div>
            <button type="button" onClick={props.onOpenPerangkat} className={btnCls}>
              <span>Perangkat &amp; Embat</span>
            </button>
            <button type="button" onClick={props.onOpenPlaybackDictionary} className={btnCls}>
              <span>Kamus Pemutaran</span>
            </button>
          </>
        )}

        {activeTab === 'alat' && (
          <>
            <button type="button" onClick={props.onOpenFindReplace} className={btnCls}>
              <Search className="w-3.5 h-3.5" />
              <span>Cari &amp; Ganti</span>
            </button>
            <button type="button" onClick={props.onOpenGotoGatra} className={btnCls}>
              <span>Pergi ke {ctx.terms.unitSingular}</span>
            </button>
            <button type="button" onClick={props.onOpenMotifLibrary} className={btnCls}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>Pustaka Motif</span>
            </button>
            <button type="button" onClick={props.onOpenClipboardImport} className={btnCls}>
              <span>Tempel Teks Not</span>
            </button>
            <button
              type="button"
              onClick={() => midiFileRef.current?.click()}
              className={btnCls}
            >
              <span>Impor Berkas MIDI</span>
            </button>
            <input
              ref={midiFileRef}
              type="file"
              accept=".mid,.midi"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) props.onImportMidiFile(f);
                e.target.value = '';
              }}
            />
            <button type="button" onClick={props.onOpenWorksheet} className={btnCls}>
              <span>Lembar Latihan (Worksheet)</span>
            </button>
            {props.onExportNeutralAngkaJson && (
              <button type="button" onClick={props.onExportNeutralAngkaJson} className={btnCls}>
                <span>Ekspor .notangka.json</span>
              </button>
            )}
            <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#3A342C] shrink-0" />
            <button
              type="button"
              onClick={props.onToggleMacroRecord}
              className={props.macroRecording ? activeBtnCls : btnCls}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{props.macroRecording ? 'Hentikan Rekam Makro' : 'Rekam Makro'}</span>
            </button>
            <button
              type="button"
              onClick={props.onOpenMacros}
              disabled={!props.hasMacros && !props.macroRecording}
              className={btnCls}
            >
              <span>Daftar Makro</span>
            </button>
            <button type="button" onClick={props.onOpenShortcuts} className={btnCls}>
              <Keyboard className="w-3.5 h-3.5" />
              <span>Pintasan</span>
            </button>
            <button type="button" onClick={props.onOpenHelp} className={btnCls}>
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Bantuan</span>
            </button>
            <button type="button" onClick={props.onStartTour} className={btnCls}>
              <span>Tur Singkat</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

