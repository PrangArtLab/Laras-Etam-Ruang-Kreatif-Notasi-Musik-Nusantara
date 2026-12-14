import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  BookOpen,
  ChevronDown,
  Compass,
  Copy,
  Eye,
  FilePlus2,
  FlipHorizontal2,
  HelpCircle,
  Keyboard,
  Layers,
  LayoutGrid,
  Maximize2,
  Mic2,
  Music,
  PanelRight,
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
  Volume2,
  Wand2,
  Wrench,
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

type MenuGroupId = 'sunting' | 'struktur' | 'tampilan' | 'alat';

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
  const [openMenu, setOpenMenu] = useState<MenuGroupId | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 96, left: 16 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const midiFileRef = useRef<HTMLInputElement>(null);

  const ctx = resolveNotationContext(props.score, props.activeSectionIdx ?? 0);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const toggleMenu = (id: MenuGroupId, el: HTMLButtonElement) => {
    if (openMenu === id) {
      setOpenMenu(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const menuWidth = id === 'struktur' || id === 'tampilan' ? 320 : 272;
    const maxLeft = Math.max(12, window.innerWidth - menuWidth - 12);
    setMenuPos({
      top: rect.bottom + 6,
      left: Math.max(12, Math.min(rect.left, maxLeft)),
    });
    setOpenMenu(id);
  };

  const btnCls =
    'inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-40 transition-colors';
  const activeBtnCls =
    'inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#18181B] bg-[#18181B] text-white dark:border-[#E2A875] dark:bg-[#E2A875] dark:text-[#11100E] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors';
  const menuItemCls =
    'w-full min-h-[38px] px-3 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 text-xs hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] disabled:opacity-45 transition-colors';

  return (
    <div
      ref={wrapRef}
      className="no-print bg-[#F5F7FA] dark:bg-[#161411] border-b border-[#E2E6EE] dark:border-[#322D27] px-3 md:px-6 shrink-0"
    >
      {/* Bar Alat Studio Satu Baris yang Ringkas */}
      <div className="min-h-[48px] py-1.5 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Urung & Ulang */}
          <button
            type="button"
            onClick={props.onUndo}
            disabled={!props.canUndo}
            title="Urung (Undo)"
            aria-label="Urung"
            className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={props.onRedo}
            disabled={!props.canRedo}
            title="Ulang (Redo)"
            aria-label="Ulang"
            className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          {/* Aksi Cepat Tambah Satuan */}
          <button
            type="button"
            onClick={props.onInsertGatraAfter}
            className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{ctx.terms.unitSingular}</span>
          </button>

          <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#322D27] mx-0.5 shrink-0" />

          {/* Pengalih Jenis Notasi */}
          <div
            role="group"
            aria-label="Sistem Notasi Partitur"
            className="inline-flex rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-0.5 shrink-0"
          >
            {(
              [
                ['kepatihan', 'Kepatihan'],
                ['angka', 'Angka'],
                ['gabungan', 'Blend'],
              ] as const
            ).map(([m, label]) => {
              const active = m === 'gabungan' ? ctx.isBlendScore : props.score.notasi === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => props.onChangeNotasi(m)}
                  className={`min-h-[28px] px-2.5 py-0.5 rounded-md text-xs whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#EEF1F6] dark:bg-[#25211D] text-[#0F172A] dark:text-[#E2A875] font-semibold'
                      : 'text-[#526075] dark:text-[#AEA598] hover:text-[#0F172A] dark:hover:text-[#F3EFE8] font-medium'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {ctx.features.showBothInputPads && (
            <button
              type="button"
              onClick={() =>
                props.onChangeInputAktif(
                  props.activeInputMode === 'kepatihan' ? 'angka' : 'kepatihan'
                )
              }
              title="Ganti papan ketik input saat mode Blend"
              className={btnCls}
            >
              <span>Input: {props.activeInputMode === 'kepatihan' ? 'Kep' : 'Angka'}</span>
            </button>
          )}

          {props.onOpenInstrumentSelector && (
            <button
              type="button"
              onClick={props.onOpenInstrumentSelector}
              className={btnCls}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Instrumen</span>
            </button>
          )}

          <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#322D27] mx-0.5 shrink-0" />

          {/* 4 Menu Kelompok Terstruktur */}
          <button
            type="button"
            aria-expanded={openMenu === 'sunting'}
            onClick={(e) => toggleMenu('sunting', e.currentTarget)}
            className={openMenu === 'sunting' ? activeBtnCls : btnCls}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Sunting</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'struktur'}
            onClick={(e) => toggleMenu('struktur', e.currentTarget)}
            className={openMenu === 'struktur' ? activeBtnCls : btnCls}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Struktur &amp; Halaman</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'tampilan'}
            onClick={(e) => toggleMenu('tampilan', e.currentTarget)}
            className={openMenu === 'tampilan' ? activeBtnCls : btnCls}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Tampilan &amp; Audio</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          <button
            type="button"
            aria-expanded={openMenu === 'alat'}
            onClick={(e) => toggleMenu('alat', e.currentTarget)}
            className={openMenu === 'alat' ? activeBtnCls : btnCls}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Alat</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>
        </div>

        {/* Sisi Kanan: Cari Perintah & Toggle Inspektor */}
        <div className="flex items-center gap-1.5 shrink-0 pl-2">
          <button
            type="button"
            onClick={props.onOpenCommandSearch}
            aria-label="Cari Perintah"
            title={`Cari Perintah (${formatShortcutForOS('Ctrl+P')})`}
            className={btnCls}
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Cari ({formatShortcutForOS('Ctrl+P')})</span>
          </button>

          <button
            type="button"
            onClick={props.onToggleInspector}
            aria-expanded={props.inspectorOpen}
            className={props.inspectorOpen ? activeBtnCls : btnCls}
          >
            <PanelRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Inspektor</span>
          </button>
        </div>
      </div>

      {/* Input tersembunyi untuk Impor MIDI */}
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

      {/* Panel Popover Menu Terstruktur (posisi tetap agar tidak terpotong scroll horizontal) */}
      {openMenu === 'sunting' && (
        <div
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-72 max-w-[calc(100vw-24px)] max-h-[75dvh] overflow-y-auto rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-2xl p-2 space-y-2 text-xs"
        >
          <div className="grid grid-cols-3 gap-1">
            <button type="button" onClick={() => { props.onCopy(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
              <Copy className="w-3.5 h-3.5" />
              <span>Salin</span>
            </button>
            <button type="button" onClick={() => { props.onCut(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
              <Scissors className="w-3.5 h-3.5" />
              <span>Potong</span>
            </button>
            <button type="button" onClick={() => { props.onPaste(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
              <span>Tempel</span>
            </button>
          </div>
          <button
            type="button"
            onClick={props.onTogglePasteMode}
            className={menuItemCls}
          >
            <span>Mode Tempel</span>
            <span className="font-semibold text-[#B45309] dark:text-[#E2A875]">
              {props.pasteMode === 'overwrite' ? 'Timpa Sel' : 'Sisip Baru'}
            </span>
          </button>

          <div className="pt-1.5 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1.5">
            <div className="px-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
              Lapisan Suara Aktif
            </div>
            <div className="grid grid-cols-4 gap-1">
              {([1, 2, 3, 4] as LayerNumber[]).map((ly) => (
                <button
                  key={ly}
                  type="button"
                  onClick={() => props.onChangeLayer(ly)}
                  className={`min-h-[34px] rounded-lg border text-xs font-semibold ${
                    props.activeLayer === ly
                      ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#11100E] dark:border-[#E2A875]'
                      : 'border-[#E2E6EE] dark:border-[#322D27]'
                  }`}
                >
                  L{ly}
                </button>
              ))}
            </div>
            <button type="button" onClick={props.onSwapLayers12} className={menuItemCls}>
              <span className="flex items-center gap-2">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Tukar Isi L1 ↔ L2</span>
              </span>
            </button>
          </div>

          <div className="pt-1.5 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1.5">
            <div className="px-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
              Olah Nada Seleksi
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={() => props.onShiftOctave(1)} className={btnCls + ' justify-center'}>
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Oktaf +1</span>
              </button>
              <button type="button" onClick={() => props.onShiftOctave(-1)} className={btnCls + ' justify-center'}>
                <span>Oktaf -1</span>
              </button>
              <button type="button" onClick={() => props.onTranspose(1)} className={btnCls + ' justify-center'}>
                <span>Transposisi +1</span>
              </button>
              <button type="button" onClick={() => props.onTranspose(-1)} className={btnCls + ' justify-center'}>
                <span>Transposisi -1</span>
              </button>
              <button type="button" onClick={() => props.onTransformSelection('retrograde')} className={btnCls + ' justify-center'}>
                <FlipHorizontal2 className="w-3.5 h-3.5" />
                <span>Retrograde</span>
              </button>
              <button type="button" onClick={() => props.onTransformSelection('invert')} className={btnCls + ' justify-center'}>
                <span>Inversi</span>
              </button>
            </div>
          </div>

          <div className="pt-1.5 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1">
            <button
              type="button"
              onClick={() => {
                props.onToggleVirtualKeyboard();
                setOpenMenu(null);
              }}
              className={menuItemCls}
            >
              <span className="flex items-center gap-2">
                <Keyboard className="w-3.5 h-3.5" />
                <span>Papan Nada Mengambang</span>
              </span>
              <span className="text-[11px] text-[#526075] dark:text-[#E2A875]">
                {props.showVirtualKeyboard ? 'Aktif' : 'Mati'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                props.onToggleWebMidi();
                setOpenMenu(null);
              }}
              className={menuItemCls}
            >
              <span className="flex items-center gap-2">
                <Music className="w-3.5 h-3.5" />
                <span>Hubungkan Keyboard MIDI</span>
              </span>
              <span className="text-[11px] text-[#526075] dark:text-[#E2A875]">
                {props.midiConnected ? 'Aktif' : 'Nonaktif'}
              </span>
            </button>
          </div>
        </div>
      )}

      {openMenu === 'struktur' && (
        <div
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-80 max-w-[calc(100vw-24px)] max-h-[75dvh] overflow-y-auto rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-2xl p-2.5 space-y-2.5 text-xs"
        >
          <div className="space-y-1">
            <div className="px-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
              Gatra, Birama &amp; Bagian
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={() => { props.onInsertGatraBefore(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <span>+{ctx.terms.unitSingular} Sebelum</span>
              </button>
              <button type="button" onClick={() => { props.onDuplicateGatra(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <Copy className="w-3.5 h-3.5" />
                <span>Gandakan</span>
              </button>
              <button type="button" onClick={() => { props.onToggleBreak('system'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <span>Baris Baru</span>
              </button>
              <button type="button" onClick={() => { props.onToggleBreak('page'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <span>Halaman Baru</span>
              </button>
            </div>

            {ctx.isBlendScore ? (
              <div className="grid grid-cols-2 gap-1 pt-1">
                <button type="button" onClick={() => { props.onAddSection('kepatihan'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Bagian Kepatihan</span>
                </button>
                <button type="button" onClick={() => { props.onAddSection('angka'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Bagian Angka</span>
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => { props.onAddSection(); setOpenMenu(null); }} className={menuItemCls}>
                <span className="flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Bagian Baru</span>
                </span>
              </button>
            )}

            {props.onOpenBirama && props.score.notasi !== 'kepatihan' && (ctx.features.showBiramaBarat || ctx.isBlendScore) && (
              <button type="button" onClick={() => { props.onOpenBirama?.(); setOpenMenu(null); }} className={menuItemCls}>
                <span>Ubah Tanda Birama</span>
                <span className="font-mono-tabular font-semibold">{props.score.birama}</span>
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1">
            {props.score.notasi !== 'angka' && ctx.features.showKolotomik && (
              <>
                <button type="button" onClick={() => { props.onAutofillKolotomik(); setOpenMenu(null); }} className={menuItemCls}>
                  <span className="flex items-center gap-2">
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Isi Kolotomik Otomatis</span>
                  </span>
                </button>
                <button type="button" onClick={() => { props.onRelocateSelaKolotomik(); setOpenMenu(null); }} className={menuItemCls}>
                  <span>Rapikan Posisi Sela Kolotomik</span>
                </button>
              </>
            )}
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={() => { props.onOpenInsertText('staf'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <Type className="w-3.5 h-3.5" />
                <span>Teks Instrumen</span>
              </button>
              <button type="button" onClick={() => { props.onOpenInsertText('sistem'); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <Mic2 className="w-3.5 h-3.5" />
                <span>Teks Sistem</span>
              </button>
            </div>
          </div>

          {/* Tata Letak Halaman & Cetak */}
          <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
                Tata Letak Halaman
              </span>
              <button
                type="button"
                onClick={() => {
                  props.onOpenEngraving();
                  setOpenMenu(null);
                }}
                className="text-[11px] font-semibold text-[#B45309] dark:text-[#E2A875] hover:underline"
              >
                Aturan Ukiran...
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Kertas</span>
                <select
                  value={props.score.kertas}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    props.onUpdateScore({ kertas: e.target.value as Score['kertas'] }, 'Ubah kertas');
                  }}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="">Tidak memilih</option>
                  {PAPER_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Orientasi</span>
                <select
                  value={props.score.orientasi ?? 'portrait'}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    props.onUpdateScore(
                      { orientasi: e.target.value as 'portrait' | 'landscape' },
                      'Ubah orientasi kertas'
                    );
                  }}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="">Tidak memilih</option>
                  <option value="portrait">Potret</option>
                  <option value="landscape">Lanskap</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Margin (mm)</span>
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
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-mono-tabular"
                />
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">
                  {ctx.isBlendScore ? 'Satuan/Baris' : `${ctx.terms.unitSingular}/Baris`}
                </span>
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
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-mono-tabular"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() =>
                  props.onUpdateScore(
                    { tampilkanGarisMargin: props.score.tampilkanGarisMargin === false },
                    'Ubah tampilan garis margin'
                  )
                }
                className={props.score.tampilkanGarisMargin !== false ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}
              >
                <span>Garis Margin</span>
              </button>
              <button
                type="button"
                onClick={props.onToggleHideEmptyTracks}
                className={props.hideEmptyTracks ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Tutup Kosong</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {openMenu === 'tampilan' && (
        <div
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-80 max-w-[calc(100vw-24px)] max-h-[75dvh] overflow-y-auto rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-2xl p-2.5 space-y-2.5 text-xs"
        >
          <div className="space-y-1.5">
            <div className="px-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
              Mode Tampilan Lembar
            </div>
            <div className="grid grid-cols-2 gap-1">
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
                  className={props.viewMode === m ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
                Zoom ({props.zoomPercent}%)
              </span>
              <div className="flex items-center gap-1">
                {props.onFitWidth && (
                  <button type="button" onClick={props.onFitWidth} className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#322D27] text-[11px] hover:border-[#18181B]">
                    Pas Lebar
                  </button>
                )}
                {props.onFitPage && (
                  <button type="button" onClick={props.onFitPage} className="px-2 py-1 rounded border border-[#E2E6EE] dark:border-[#322D27] text-[11px] hover:border-[#18181B]">
                    Pas Halaman
                  </button>
                )}
              </div>
            </div>
            <input
              type="range"
              min={35}
              max={200}
              step={5}
              value={props.zoomPercent}
              onChange={(e) => props.onChangeZoom(Number(e.target.value))}
              className="w-full accent-[#18181B] dark:accent-[#E2A875]"
            />
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Filter Lapisan</span>
                <select
                  value={props.layerFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    props.onChangeLayerFilter(
                      !val || val === 'all' ? 'all' : (Number(val) as LayerNumber)
                    );
                  }}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="">Tidak memilih</option>
                  <option value="all">Semua</option>
                  <option value="1">Hanya L1</option>
                  <option value="2">Hanya L2</option>
                  <option value="3">Hanya L3</option>
                  <option value="4">Hanya L4</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-[#526075] dark:text-[#AEA598] block">Meja Kanvas</span>
                <select
                  value={props.deskTexture}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    props.onChangeDeskTexture(e.target.value as DeskTexture);
                  }}
                  className="w-full min-h-[34px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
                >
                  <option value="">Tidak memilih</option>
                  <option value="klasik">Klasik</option>
                  <option value="kertas">Kertas Hangat</option>
                  <option value="kayu">Kayu Jati</option>
                  <option value="gelap">Gelap</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button type="button" onClick={props.onToggleShowHandles} className={props.showHandles ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}>
                <span>Jeda</span>
              </button>
              <button type="button" onClick={props.onToggleNavigator} className={props.navigatorOpen ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}>
                <Compass className="w-3.5 h-3.5" />
                <span>Peta</span>
              </button>
              <button type="button" onClick={() => { props.onToggleFocusMode(); setOpenMenu(null); }} className={props.focusMode ? activeBtnCls + ' justify-center' : btnCls + ' justify-center'}>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Fokus</span>
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1">
            <div className="px-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
              Audio &amp; Pemutaran
            </div>
            <div className="grid grid-cols-2 gap-1">
              <button type="button" onClick={() => { props.onPlayFromStart(); setOpenMenu(null); }} className={activeBtnCls + ' justify-center'}>
                <Play className="w-3.5 h-3.5" />
                <span>{props.isPlaying ? 'Jeda' : 'Putar Awal'}</span>
              </button>
              <button type="button" onClick={() => { props.onStop(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <Square className="w-3.5 h-3.5" />
                <span>Hentikan</span>
              </button>
              <button type="button" onClick={() => { props.onPlayFromActiveGatra(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <span>Dari {ctx.terms.unitSingular} Aktif</span>
              </button>
              <button type="button" onClick={() => { props.onPlaySelection(); setOpenMenu(null); }} className={btnCls + ' justify-center'}>
                <span>Putar Seleksi</span>
              </button>
            </div>
            <button type="button" onClick={() => { props.onOpenMixer(); setOpenMenu(null); }} className={menuItemCls}>
              <span className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5" />
                <span>Mixer 8-Kanal</span>
              </span>
            </button>
            <button type="button" onClick={() => { props.onOpenPerangkat(); setOpenMenu(null); }} className={menuItemCls}>
              <span>Perangkat &amp; Embat Gamelan</span>
            </button>
            <button type="button" onClick={() => { props.onOpenPlaybackDictionary(); setOpenMenu(null); }} className={menuItemCls}>
              <span>Kamus Pemutaran Ekspresi</span>
            </button>
          </div>
        </div>
      )}

      {openMenu === 'alat' && (
        <div
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-72 max-w-[calc(100vw-24px)] max-h-[75dvh] overflow-y-auto rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-2xl p-2 space-y-1 text-xs"
        >
          <button type="button" onClick={() => { props.onOpenQuickStart(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Buat Partitur Baru...</span>
            </span>
          </button>
          <button type="button" onClick={() => { props.onOpenFindReplace(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              <span>Cari &amp; Ganti Simbol</span>
            </span>
          </button>
          <button type="button" onClick={() => { props.onOpenGotoGatra(); setOpenMenu(null); }} className={menuItemCls}>
            <span>Pergi ke {ctx.terms.unitSingular}...</span>
          </button>
          <button type="button" onClick={() => { props.onOpenMotifLibrary(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Pustaka Motif</span>
            </span>
          </button>

          <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />

          <button type="button" onClick={() => { props.onOpenClipboardImport(); setOpenMenu(null); }} className={menuItemCls}>
            <span>Tempel Teks Notasi</span>
          </button>
          <button type="button" onClick={() => { midiFileRef.current?.click(); setOpenMenu(null); }} className={menuItemCls}>
            <span>Impor Berkas MIDI (.mid)</span>
          </button>
          {props.onOpenCustomStudio && (
            <button type="button" onClick={() => { props.onOpenCustomStudio?.(); setOpenMenu(null); }} className={menuItemCls}>
              <span className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Simbol Kustom (.npack)</span>
              </span>
            </button>
          )}
          <button type="button" onClick={() => { props.onOpenWorksheet(); setOpenMenu(null); }} className={menuItemCls}>
            <span>Buat Lembar Latihan</span>
          </button>
          {props.onExportNeutralAngkaJson && (
            <button type="button" onClick={() => { props.onExportNeutralAngkaJson?.(); setOpenMenu(null); }} className={menuItemCls}>
              <span>Ekspor JSON Not Angka (.notangka.json)</span>
            </button>
          )}

          <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />

          <button type="button" onClick={() => { props.onToggleMacroRecord(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{props.macroRecording ? 'Hentikan Rekam Makro' : 'Rekam Makro'}</span>
            </span>
          </button>
          <button
            type="button"
            disabled={!props.hasMacros && !props.macroRecording}
            onClick={() => { props.onOpenMacros(); setOpenMenu(null); }}
            className={menuItemCls}
          >
            <span>Daftar Makro</span>
          </button>

          <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />

          <button type="button" onClick={() => { props.onOpenShortcuts(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <Keyboard className="w-3.5 h-3.5" />
              <span>Daftar Pintasan Keyboard</span>
            </span>
          </button>
          <button type="button" onClick={() => { props.onOpenHelp(); setOpenMenu(null); }} className={menuItemCls}>
            <span className="flex items-center gap-2">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Panduan &amp; Bantuan</span>
            </span>
          </button>
          <button type="button" onClick={() => { props.onStartTour(); setOpenMenu(null); }} className={menuItemCls}>
            <span>Mulai Tur Singkat</span>
          </button>
        </div>
      )}
    </div>
  );
}
