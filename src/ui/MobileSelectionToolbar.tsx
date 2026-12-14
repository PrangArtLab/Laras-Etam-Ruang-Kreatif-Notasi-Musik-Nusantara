import React from 'react';
import { Copy, Delete, Scissors, CheckSquare, Clipboard } from 'lucide-react';

interface MobileSelectionToolbarProps {
  visible: boolean;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onDelete: () => void;
  onSelectAll: () => void;
}

export function MobileSelectionToolbar({
  visible,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  onSelectAll,
}: MobileSelectionToolbarProps) {
  if (!visible) return null;

  return (
    <div
      role="toolbar"
      aria-label="Aksi Cepat Sunting"
      className="no-print fixed bottom-20 left-1/2 -translate-x-1/2 z-40 md:hidden flex items-center gap-1 bg-[#18181B] dark:bg-[#2A2520] text-white px-3 py-2 rounded-2xl shadow-xl border border-white/10 text-xs animate-in fade-in slide-in-from-bottom-3"
    >
      <button
        type="button"
        onClick={onCopy}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 transition-colors font-medium"
        title="Salin"
      >
        <Copy className="w-3.5 h-3.5 text-[#E2A875]" />
        <span>Salin</span>
      </button>

      <button
        type="button"
        onClick={onCut}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 transition-colors font-medium"
        title="Potong"
      >
        <Scissors className="w-3.5 h-3.5 text-[#E2A875]" />
        <span>Potong</span>
      </button>

      <button
        type="button"
        onClick={onPaste}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 transition-colors font-medium"
        title="Tempel"
      >
        <Clipboard className="w-3.5 h-3.5 text-[#E2A875]" />
        <span>Tempel</span>
      </button>

      <div className="h-4 w-px bg-white/20 mx-0.5" />

      <button
        type="button"
        onClick={onDelete}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 text-red-300 transition-colors font-medium"
        title="Hapus"
      >
        <Delete className="w-3.5 h-3.5" />
        <span>Hapus</span>
      </button>

      <button
        type="button"
        onClick={onSelectAll}
        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-white/15 transition-colors font-medium"
        title="Pilih Semua"
      >
        <CheckSquare className="w-3.5 h-3.5 text-[#E2A875]" />
        <span>Semua</span>
      </button>
    </div>
  );
}
