import React from 'react';
import {
  Copy,
  Scissors,
  Clipboard,
  Trash2,
  Columns3,
  BoxSelect,
  CheckSquare,
  X,
} from 'lucide-react';

interface MobileSelectionToolbarProps {
  visible: boolean;
  selectionCount?: number;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onDelete: () => void;
  onSelectAll: () => void;
  onSelectGatra: () => void;
  onSelectBlock: () => void;
  onClose: () => void;
}

export function MobileSelectionToolbar({
  visible,
  selectionCount = 1,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  onSelectAll,
  onSelectGatra,
  onSelectBlock,
  onClose,
}: MobileSelectionToolbarProps) {
  if (!visible) return null;

  return (
    <div
      role="toolbar"
      aria-label="Bar Alat Aksi Cepat Notasi"
      className="no-print fixed bottom-14 sm:bottom-18 landscape:bottom-10 left-1/2 -translate-x-1/2 z-40 flex flex-col sm:flex-row landscape:flex-row items-center gap-1 sm:gap-1.5 bg-[#18181B]/95 dark:bg-[#201C18]/95 text-white p-1.5 sm:px-3 sm:py-2 rounded-2xl shadow-2xl border border-[#E2A875]/35 text-xs animate-in fade-in slide-in-from-bottom-2 backdrop-blur-md max-w-[calc(100vw-16px)] select-none pointer-events-auto"
    >
      {/* Baris 1 / Kelompok 1: Clipboard & Hapus */}
      <div className="flex items-center gap-0.5 sm:gap-1">
        <button
          type="button"
          onClick={onCopy}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 active:bg-white/25 transition-all font-medium text-[11px] sm:text-xs text-[#F4F4F5] active:scale-95"
          title="Salin nada terpilih"
          aria-label="Salin"
        >
          <Copy className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Salin</span>
        </button>

        <button
          type="button"
          onClick={onCut}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 active:bg-white/25 transition-all font-medium text-[11px] sm:text-xs text-[#F4F4F5] active:scale-95"
          title="Potong nada terpilih"
          aria-label="Potong"
        >
          <Scissors className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Potong</span>
        </button>

        <button
          type="button"
          onClick={onPaste}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 active:bg-white/25 transition-all font-medium text-[11px] sm:text-xs text-[#F4F4F5] active:scale-95"
          title="Tempel nada dari papan klip"
          aria-label="Tempel"
        >
          <Clipboard className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Tempel</span>
        </button>

        <button
          type="button"
          onClick={onDelete}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-red-500/20 active:bg-red-500/30 text-red-300 transition-all font-medium text-[11px] sm:text-xs active:scale-95"
          title="Hapus nada terpilih"
          aria-label="Hapus"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Hapus</span>
        </button>

        {/* Tombol Tutup pada potret layar ponsel */}
        <button
          type="button"
          onClick={onClose}
          className="sm:hidden landscape:hidden p-1.5 rounded-xl hover:bg-white/15 text-white/70 hover:text-white transition-all ml-1 active:scale-95"
          title="Tutup bilah alat apung"
          aria-label="Tutup"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Pembatas untuk tablet atau orientasi lanskap */}
      <div className="hidden sm:block landscape:block h-4 w-px bg-white/20 mx-0.5" />

      {/* Pembatas baris tipis pada potret layar ponsel */}
      <div className="sm:hidden landscape:hidden w-full h-px bg-white/10 my-0.5" />

      {/* Baris 2 / Kelompok 2: Seleksi Gatra, Blok, dan Semua */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onSelectGatra}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 transition-all text-[11px] sm:text-xs font-medium active:scale-95"
          title="Pilih seluruh birama / gatra aktif"
          aria-label="Pilih Gatra"
        >
          <Columns3 className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Pilih Gatra</span>
        </button>

        <button
          type="button"
          onClick={onSelectBlock}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 transition-all text-[11px] sm:text-xs font-medium active:scale-95"
          title="Pilih satu blok nada (2 gatra)"
          aria-label="Pilih Blok"
        >
          <BoxSelect className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Pilih Blok</span>
        </button>

        <button
          type="button"
          onClick={onSelectAll}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 transition-all text-[11px] sm:text-xs font-medium active:scale-95"
          title="Pilih semua nada di trek instrumen"
          aria-label="Pilih Semua"
        >
          <CheckSquare className="w-3.5 h-3.5 text-[#E2A875]" />
          <span>Semua</span>
        </button>

        {selectionCount > 1 && (
          <span className="hidden sm:inline-flex landscape:inline-flex text-[10px] text-[#E2A875] bg-[#E2A875]/15 border border-[#E2A875]/30 px-2 py-0.5 rounded-full font-mono font-medium ml-1">
            {selectionCount} sel
          </span>
        )}

        {/* Tombol Tutup pada tablet / lanskap / desktop */}
        <button
          type="button"
          onClick={onClose}
          className="hidden sm:flex landscape:flex p-1.5 rounded-xl hover:bg-white/15 text-white/70 hover:text-white transition-all ml-0.5 active:scale-95"
          title="Tutup bilah alat apung"
          aria-label="Tutup"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
