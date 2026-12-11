import { useMemo, useState } from 'react';
import { Music2, Search, Volume2, X } from 'lucide-react';
import { InstrumentType } from '../model/types';
import {
  ALL_INSTRUMENT_GROUPS,
  GM_PROGRAM_NAMES,
  INSTRUMENT_CATALOG,
} from '../notasi/midiInstruments';
import {
  ALL_CATALOG_SECTIONS,
  CatalogInstrument,
  CatalogSection,
  FULL_INSTRUMENT_CATALOG,
  inferGmProgramForCatalog,
  isCatalogTwoHands,
  resolveCatalogInstrument,
  resolveLegacyInstrumentType,
} from '../audio/instrumentCatalog';
import { universalAudioEngine } from '../audio/AudioEngine';
import { sharedAudioEngine } from '../playback/audioEngine';

interface InstrumentSelectorModalProps {
  onSelectInstrument: (jenis: InstrumentType, catalogInstrumentId?: string) => void;
  onClose: () => void;
}

type SectionTab = 'Semua' | CatalogSection | 'Nusantara79';

const TIMBRE_LABELS: Record<string, string> = {
  piano_grand: 'Grand Piano',
  piano_electric: 'Electric Piano',
  harpsichord: 'Harpsichord',
  organ_pipe: 'Pipe Organ',
  bowed_string: 'Bowed Strings',
  bowed_folk: 'Bowed Folk',
  plucked_guitar: 'Plucked Guitar',
  plucked_lute: 'Plucked Lute',
  woodwind_flute: 'Woodwind Flute',
  woodwind_reed: 'Woodwind Reed',
  mouth_organ: 'Mouth Organ',
  brass_horn: 'Brass',
  gamelan_bronze: 'Gamelan Bronze',
  gamelan_gong: 'Gamelan Gong',
  wood_percussion: 'Wood Percussion',
  membrane_drum: 'Membrane Drum',
  metal_percussion: 'Metal Percussion',
  jews_harp: 'Jew’s Harp',
  vocal_choir: 'Vocal / Choir',
  synth_lead: 'Synth',
};

export function InstrumentSelectorModal({
  onSelectInstrument,
  onClose,
}: InstrumentSelectorModalProps) {
  const [query, setQuery] = useState('');
  const [sectionTab, setSectionTab] = useState<SectionTab>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [nusantaraGroup, setNusantaraGroup] = useState<string>('Semua');
  const [previewingId, setPreviewingId] = useState<string | null>(null);

  const sectionCategories = useMemo(() => {
    if (sectionTab === 'Semua' || sectionTab === 'Nusantara79') return [];
    const cats = new Set<string>();
    for (const entry of FULL_INSTRUMENT_CATALOG) {
      if (entry.section === sectionTab) cats.add(entry.category);
    }
    return Array.from(cats);
  }, [sectionTab]);

  const filteredCatalog = useMemo<CatalogInstrument[]>(() => {
    if (sectionTab === 'Nusantara79') return [];
    const q = query.trim().toLowerCase();
    return FULL_INSTRUMENT_CATALOG.filter((entry) => {
      if (sectionTab !== 'Semua' && entry.section !== sectionTab) return false;
      if (selectedCategory !== 'Semua' && entry.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.section.toLowerCase().includes(q) ||
        entry.timbreProfile.toLowerCase().includes(q) ||
        (TIMBRE_LABELS[entry.timbreProfile] ?? '').toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q)
      );
    });
  }, [query, sectionTab, selectedCategory]);

  const filteredNusantara = useMemo(() => {
    if (sectionTab !== 'Nusantara79') return [];
    const q = query.trim().toLowerCase();
    return INSTRUMENT_CATALOG.filter((entry) => {
      if (nusantaraGroup !== 'Semua' && entry.group !== nusantaraGroup) return false;
      if (!q) return true;
      return (
        entry.label.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        entry.timbreFamily.toLowerCase().includes(q) ||
        entry.gmName.toLowerCase().includes(q) ||
        (GM_PROGRAM_NAMES[entry.gmProgram] ?? '').toLowerCase().includes(q)
      );
    });
  }, [query, sectionTab, nusantaraGroup]);

  const handleSelectSection = (next: SectionTab) => {
    setSectionTab(next);
    setSelectedCategory('Semua');
    setNusantaraGroup('Semua');
  };

  const handlePreviewCatalog = async (entry: CatalogInstrument) => {
    setPreviewingId(entry.id);
    try {
      const testPitch =
        entry.timbreProfile === 'gamelan_gong'
          ? 'G2'
          : entry.transposeSemitones && entry.transposeSemitones <= -12
          ? 'C3'
          : 'C4';
      await universalAudioEngine.playSingleNote(entry.id, testPitch, '4n', 0.8);
    } finally {
      window.setTimeout(() => {
        setPreviewingId((prev) => (prev === entry.id ? null : prev));
      }, 320);
    }
  };

  const handlePreviewNusantara = (id: InstrumentType) => {
    setPreviewingId(id);
    const cat = resolveCatalogInstrument(id);
    sharedAudioEngine.previewSingleNote(261.63, [], id, cat?.id);
    window.setTimeout(() => {
      setPreviewingId((prev) => (prev === id ? null : prev));
    }, 320);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Katalog Lengkap Instrumen Musik Dunia dan Nusantara"
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-5xl max-h-[88vh] flex flex-col rounded-2xl border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] shadow-2xl text-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E6EE] dark:border-[#3A342C] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Music2 className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
            <div>
              <h2 className="font-display text-lg font-bold">
                Katalog Lengkap Instrumen ({FULL_INSTRUMENT_CATALOG.length} Instrumen +{' '}
                {INSTRUMENT_CATALOG.length} Nusantara)
              </h2>
              <p className="text-[11px] text-[#526075] dark:text-[#B5AB9C]">
                Pilih instrumen orkestra Barat, Gamelan Jawa, musik tradisional Kalimantan Timur,
                World &amp; Ethnic, atau ensambel Nusantara lengkap dengan pratinjau audio langsung.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemilih instrumen"
            className="p-1 rounded hover:bg-[#EEF1F6] dark:hover:bg-[#27221C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#E2E6EE] dark:border-[#3A342C] space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#526075]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama instrumen, kategori, profil suara, atau tradisi..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </div>

          {/* Filter Bagian Utama */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectSection('Semua')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                sectionTab === 'Semua'
                  ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                  : 'border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B]'
              }`}
            >
              Semua Katalog ({FULL_INSTRUMENT_CATALOG.length})
            </button>
            {ALL_CATALOG_SECTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => handleSelectSection(sec)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                  sectionTab === sec
                    ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                    : 'border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B]'
                }`}
              >
                {sec}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleSelectSection('Nusantara79')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                sectionTab === 'Nusantara79'
                  ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                  : 'border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B]'
              }`}
            >
              Tradisi Nusantara (Bali/Sunda/Betawi · {INSTRUMENT_CATALOG.length})
            </button>
          </div>

          {/* Filter Sub-kategori per Bagian */}
          {sectionCategories.length > 1 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('Semua')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                  selectedCategory === 'Semua'
                    ? 'bg-[#18181B]/10 dark:bg-[#E2A875]/20 border-[#18181B] dark:border-[#E2A875] text-[#0F172A] dark:text-[#F3EFE8]'
                    : 'border-[#E2E6EE] dark:border-[#3A342C] text-[#526075] dark:text-[#B5AB9C]'
                }`}
              >
                Semua Kategori
              </button>
              {sectionCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                    selectedCategory === cat
                      ? 'bg-[#18181B]/10 dark:bg-[#E2A875]/20 border-[#18181B] dark:border-[#E2A875] text-[#0F172A] dark:text-[#F3EFE8]'
                      : 'border-[#E2E6EE] dark:border-[#3A342C] text-[#526075] dark:text-[#B5AB9C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {sectionTab === 'Nusantara79' && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              <button
                type="button"
                onClick={() => setNusantaraGroup('Semua')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                  nusantaraGroup === 'Semua'
                    ? 'bg-[#18181B]/10 dark:bg-[#E2A875]/20 border-[#18181B] dark:border-[#E2A875]'
                    : 'border-[#E2E6EE] dark:border-[#3A342C] text-[#526075] dark:text-[#B5AB9C]'
                }`}
              >
                Semua Daerah
              </button>
              {ALL_INSTRUMENT_GROUPS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setNusantaraGroup(g)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                    nusantaraGroup === g
                      ? 'bg-[#18181B]/10 dark:bg-[#E2A875]/20 border-[#18181B] dark:border-[#E2A875]'
                      : 'border-[#E2E6EE] dark:border-[#3A342C] text-[#526075] dark:text-[#B5AB9C]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {sectionTab !== 'Nusantara79' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredCatalog.map((entry) => {
                  const twoHands = isCatalogTwoHands(entry);
                  const gm = inferGmProgramForCatalog(entry);
                  const isPreviewing = previewingId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        const legacyJenis = resolveLegacyInstrumentType(entry.id);
                        onSelectInstrument(legacyJenis, entry.id);
                        onClose();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          const legacyJenis = resolveLegacyInstrumentType(entry.id);
                          onSelectInstrument(legacyJenis, entry.id);
                          onClose();
                        }
                      }}
                      className="cursor-pointer text-left rounded-xl border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA]/70 dark:bg-[#27221C]/70 hover:border-[#18181B] dark:hover:border-[#E2A875] p-3 space-y-1.5 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-semibold text-[#0F172A] dark:text-[#F3EFE8] block truncate">
                            {entry.name}
                          </span>
                          <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] block truncate">
                            {entry.category}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handlePreviewCatalog(entry);
                          }}
                          title="Dengar pratinjau suara instrumen"
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] shrink-0 transition-colors ${
                            isPreviewing
                              ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:border-[#18181B]'
                          }`}
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Dengar</span>
                        </button>
                      </div>

                      <div className="text-[10px] text-[#526075] dark:text-[#B5AB9C] flex items-center justify-between gap-2 flex-wrap">
                        <span>{TIMBRE_LABELS[entry.timbreProfile] ?? entry.timbreProfile}</span>
                        <span className="font-mono-tabular flex items-center gap-1.5">
                          {entry.sampleFolder && (
                            <span className="text-[9px] font-sans font-medium text-[#15803D] dark:text-[#7CC79A]">
                              Salamander CC-BY 3.0
                            </span>
                          )}
                          {twoHands && (
                            <span className="text-[#18181B] dark:text-[#E2A875]">2 baris</span>
                          )}
                          <span>
                            {gm.isPercussion ? 'Perkusi' : `GM #${gm.gmProgram}`}
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filteredCatalog.length === 0 && (
                <div className="py-10 text-center text-[#526075] dark:text-[#B5AB9C]">
                  Tidak ada instrumen yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
                </div>
              )}
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {filteredNusantara.map((entry) => {
                  const mapped = resolveCatalogInstrument(entry.id);
                  const isPreviewing = previewingId === entry.id;
                  return (
                    <div
                      key={entry.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        onSelectInstrument(entry.id, mapped?.id);
                        onClose();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectInstrument(entry.id, mapped?.id);
                          onClose();
                        }
                      }}
                      className="cursor-pointer text-left rounded-xl border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA]/70 dark:bg-[#27221C]/70 hover:border-[#18181B] dark:hover:border-[#E2A875] p-3 space-y-1.5 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
                          {entry.label}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewNusantara(entry.id);
                          }}
                          title="Dengar pratinjau suara instrumen"
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] shrink-0 transition-colors ${
                            isPreviewing
                              ? 'bg-[#18181B] text-white border-[#18181B] dark:bg-[#E2A875] dark:text-[#15120F]'
                              : 'border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] hover:border-[#18181B]'
                          }`}
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Dengar</span>
                        </button>
                      </div>
                      <div className="text-[10px] text-[#526075] dark:text-[#B5AB9C] flex items-center justify-between gap-2">
                        <span>{entry.group}</span>
                        <span className="font-mono-tabular">
                          {entry.twoHands ? '2 baris · ' : ''}
                          {entry.isPercussion
                            ? `Ch 10 · Note ${entry.percussionMidiNote ?? 36}`
                            : `GM #${entry.gmProgram}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filteredNusantara.length === 0 && (
                <div className="py-10 text-center text-[#526075] dark:text-[#B5AB9C]">
                  Tidak ada instrumen yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
