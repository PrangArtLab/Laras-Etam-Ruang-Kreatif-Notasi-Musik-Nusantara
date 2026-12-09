import { useMemo, useState } from 'react';
import { Music2, Search, X } from 'lucide-react';
import { InstrumentType } from '../model/types';
import {
  ALL_INSTRUMENT_GROUPS,
  GM_PROGRAM_NAMES,
  INSTRUMENT_CATALOG,
  InstrumentTraditionGroup,
} from '../notasi/midiInstruments';

interface InstrumentSelectorModalProps {
  onSelectInstrument: (jenis: InstrumentType) => void;
  onClose: () => void;
}

export function InstrumentSelectorModal({
  onSelectInstrument,
  onClose,
}: InstrumentSelectorModalProps) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<'Semua' | InstrumentTraditionGroup>('Semua');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INSTRUMENT_CATALOG.filter((entry) => {
      if (group !== 'Semua' && entry.group !== group) return false;
      if (!q) return true;
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        entry.timbreFamily.toLowerCase().includes(q) ||
        entry.gmName.toLowerCase().includes(q) ||
        (GM_PROGRAM_NAMES[entry.gmProgram] ?? '').toLowerCase().includes(q)
      );
    });
  }, [query, group]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Katalog Instrumen Nusantara dan Konvensional"
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] shadow-2xl text-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#DDD5C8] dark:border-[#3A342C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Music2 className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
            <div>
              <h2 className="font-display text-lg font-bold">
                Tambah Instrumen Nusantara &amp; Konvensional ({INSTRUMENT_CATALOG.length})
              </h2>
              <p className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
                Pilih instrumen gamelan Jawa, Bali, Sunda, Betawi, Kutai, atau instrumen umum
                lengkap dengan pemetaan General MIDI.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemilih instrumen"
            className="p-1 rounded hover:bg-[#F0EBE2] dark:hover:bg-[#27221C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#DDD5C8] dark:border-[#3A342C] space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6257]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama instrumen, wilayah tradisi, atau suara MIDI..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setGroup('Semua')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                group === 'Semua'
                  ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                  : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
              }`}
            >
              Semua ({INSTRUMENT_CATALOG.length})
            </button>
            {ALL_INSTRUMENT_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                  group === g
                    ? 'bg-[#7A4A2B] text-white border-[#7A4A2B] dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filtered.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectInstrument(entry.id);
                  onClose();
                }}
                className="text-left rounded-xl border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE]/70 dark:bg-[#27221C]/70 hover:border-[#7A4A2B] dark:hover:border-[#E2A875] p-3 space-y-1 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-[#1F1B16] dark:text-[#F3EFE8]">
                    {entry.label}
                  </span>
                  {entry.twoHands && (
                    <span className="text-[10px] font-mono-tabular text-[#7A4A2B] dark:text-[#E2A875] shrink-0">
                      2 baris
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C] flex items-center justify-between gap-2">
                  <span>{entry.group}</span>
                  <span className="font-mono-tabular">
                    {entry.isPercussion
                      ? `Ch 10 · Note ${entry.percussionMidiNote ?? 36}`
                      : `GM #${entry.gmProgram}`}
                  </span>
                </div>
              </button>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="py-10 text-center text-[#6B6257] dark:text-[#B5AB9C]">
              Tidak ada instrumen yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
