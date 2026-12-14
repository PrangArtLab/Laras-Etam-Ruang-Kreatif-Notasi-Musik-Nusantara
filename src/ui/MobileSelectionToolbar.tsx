import React, { useState } from 'react';
import { Copy, Delete, Scissors, CheckSquare, Clipboard, BoxSelect, Columns3 } from 'lucide-react';

interface MobileSelectionToolbarProps {
  visible: boolean;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onDelete: () => void;
  onSelectAll: () => void;
  onSelectGatra: () => void;
  onSelectBlock: () => void;
}

export function MobileSelectionToolbar({
  visible,
  onCopy,
  onCut,
  onPaste,
  onDelete,
  onSelectAll,
  onSelectGatra,
  onSelectBlock,
}: MobileSelectionToolbarProps) {
  const [expanded, setExpanded] = useState(false);

  if (!visible) return null;

  return (
    <div
      role="toolbar"
      aria-label="Aksi Cepat Sunting"
      className="no-print fixed bottom-20 left-1/2 -translate-x-1/2 z-40 md:hidden flex flex-col items-center gap-1.5 bg-[#18181B] dark:bg-[#2A2520] text-white px-3.5 py-2.5 rounded-2xl shadow-2xl border border-white/15 text-xs animate-in fade-in slide-in-from-bottom-3 backdrop-blur-md"
    >
      <div className="flex items-center gap-1">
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
          onClick={() => setExpanded((v) => !v)}
          className="px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 font-semibold text-[11px]"
        >
          {expanded ? 'Sembunyikan' : 'Pilih...'}
        </button>
      </div>

      {expanded && (
        <div className="flex items-center gap-1.5 pt-1.5 border-t border-white/15 w-full justify-center">
          <button
            type="button"
            onClick={() => {
              onSelectGatra();
              setExpanded(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/25 transition-colors text-[11px] font-medium"
            title="Pilih Gatra / Birama Aktif"
          >
            <Columns3 className="w-3.5 h-3.5 text-[#E2A875]" />
            <span>Pilih Gatra</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectBlock();
              setExpanded(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/25 transition-colors text-[11px] font-medium"
            title="Aktifkan Mode Blok Seleksi"
          >
            <BoxSelect className="w-3.5 h-3.5 text-[#E2A875]" />
            <span>Pilih Blok</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectAll();
              setExpanded(false);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/25 transition-colors text-[11px] font-medium"
            title="Pilih Semua di Track"
          >
            <CheckSquare className="w-3.5 h-3.5 text-[#E2A875]" />
            <span>Semua</span>
          </button>
        </div>
      )}
    </div>
  );
}
