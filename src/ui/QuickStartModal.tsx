import { useRef, useState } from 'react';
import {
  ClipboardPaste,
  Download,
  FilePlus2,
  FolderOpen,
  GraduationCap,
  Music2,
  X,
} from 'lucide-react';
import { Laras, NotationMode, Pathet, Score, SistemNada } from '../model/types';
import { BUILTIN_PRESETS } from '../model/presets';
import {
  createDefaultEngravingRules,
  createEmptyGatra,
  createInstrumentTrack,
  genId,
} from '../model/migration';
import {
  findTempoTermByBpm,
  getTempoTermInfo,
  KEY_SIGNATURES,
  TEMPO_TERMS,
} from '../notasi/teoriAngka';

interface QuickStartModalProps {
  recentScores: Score[];
  defaultNotasi: NotationMode;
  defaultLaras: Laras;
  defaultPathet: Pathet;
  defaultTempo: number;
  defaultPaper: Score['kertas'];
  onCreateScore: (score: Score) => void;
  onOpenScore: (score: Score) => void;
  onOpenLocalFile: () => void;
  onImportJsonFile: (file: File) => void;
  onImportMidiFile: (file: File) => void;
  onOpenClipboardImport: () => void;
  onOpenDownloadCenter: () => void;
  onOpenWorksheetCreator: () => void;
  onClose: () => void;
}

export function QuickStartModal({
  recentScores,
  defaultNotasi,
  defaultLaras,
  defaultPathet,
  defaultTempo,
  defaultPaper,
  onCreateScore,
  onOpenScore,
  onOpenLocalFile,
  onImportJsonFile,
  onImportMidiFile,
  onOpenClipboardImport,
  onOpenDownloadCenter,
  onOpenWorksheetCreator,
  onClose,
}: QuickStartModalProps) {
  const [judul, setJudul] = useState('Gending Baru');
  const [notasi, setNotasi] = useState<NotationMode>(defaultNotasi);
  const [laras, setLaras] = useState<Laras>(defaultLaras);
  const [sistemNada, setSistemNada] = useState<SistemNada>(
    defaultNotasi === 'angka' ? 'diatonis_umum' : defaultLaras
  );
  const [pathet, setPathet] = useState<Pathet>(defaultPathet);
  const [keySigId, setKeySigId] = useState('0n');
  const [tempoIstilah, setTempoIstilah] = useState(
    findTempoTermByBpm(defaultTempo).istilah
  );
  const [tempoBpm, setTempoBpm] = useState(defaultTempo);
  const [gatraCount, setGatraCount] = useState(8);
  const jsonRef = useRef<HTMLInputElement>(null);
  const midiRef = useRef<HTMLInputElement>(null);

  const handleCreateCustom = () => {
    const instType = notasi === 'angka' ? 'vokal' : 'balungan';
    const track = createInstrumentTrack(instType, Math.max(1, gatraCount));
    const gatraList = [];
    for (let i = 0; i < Math.max(1, gatraCount); i += 1) {
      gatraList.push(createEmptyGatra(i + 1, false));
    }
    track.gatra = gatraList;
    const keySpec = KEY_SIGNATURES.find((k) => k.id === keySigId) ?? KEY_SIGNATURES[0];
    const now = new Date().toISOString();
    const score: Score = {
      id: genId('score'),
      versi: 3,
      judul: judul.trim() || (notasi === 'angka' ? 'Lagu Not Angka Baru' : 'Gending Baru'),
      notasi,
      inputAktif: notasi === 'angka' ? 'angka' : 'kepatihan',
      laras,
      sistemNada,
      pathet,
      irama: notasi === 'angka' ? '' : 'I',
      nadaDasar: keySpec.nadaDasar,
      tandaKunci: { jumlah: keySpec.jumlah, jenis: keySpec.jenis },
      modeTonic: sistemNada === 'diatonis_minor' || sistemNada === 'pentatonik_minor' ? 'minor' : 'mayor',
      tempo: Math.max(10, Math.min(240, tempoBpm || defaultTempo)),
      tempoIstilah,
      birama: '4/4',
      gatraPerBaris: 4,
      kertas: defaultPaper,
      orientasi: 'portrait',
      marginMm: 15,
      tampilkanHeaderCetak: true,
      tampilkanNomorHalaman: true,
      bentukGendhing: {
        nama: notasi === 'angka' ? 'Not Angka' : 'Ladrang',
        gatraPerKenong: 2,
        gatraPerKempul: 2,
        gatraPerKethuk: 1,
      },
      aturanUkiran: createDefaultEngravingRules(),
      bagian: [
        {
          id: genId('bagian'),
          label: notasi === 'angka' ? 'Lagu' : 'Bagian I (Umpak)',
          sistemNada,
          instrumen: [track],
        },
      ],
      dibuat: now,
      diperbarui: now,
    };
    onCreateScore(score);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mulai Cepat Partitur Baru"
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] shadow-2xl text-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E6EE] dark:border-[#3A342C] flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Mulai Cepat — Buat atau Buka Partitur</h2>
          <button type="button" onClick={onClose} aria-label="Tutup mulai cepat">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Kolom Kiri: Buat Kustom + Impor */}
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E2E6EE] dark:border-[#3A342C] p-4 space-y-3">
              <h3 className="font-semibold text-sm">Partitur Kustom Baru</h3>
              <label className="block space-y-1">
                <span>Judul</span>
                <input
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span>Notasi</span>
                  <select
                    value={notasi}
                    onChange={(e) => {
                      const nextMode = e.target.value as NotationMode;
                      setNotasi(nextMode);
                      if (nextMode === 'angka' && (sistemNada === 'pelog' || sistemNada === 'slendro')) {
                        setSistemNada('diatonis_umum');
                      } else if (nextMode === 'kepatihan' && sistemNada !== 'pelog' && sistemNada !== 'slendro') {
                        setSistemNada(laras);
                      }
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  >
                    <option value="kepatihan">Kepatihan</option>
                    <option value="angka">Not Angka</option>
                    <option value="ganda">Ganda</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span>Sistem / Tangga Nada</span>
                  <select
                    value={sistemNada}
                    onChange={(e) => {
                      const next = e.target.value as SistemNada;
                      setSistemNada(next);
                      if (next === 'pelog' || next === 'slendro') setLaras(next);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  >
                    <option value="diatonis_umum">Diatonik Mayor</option>
                    <option value="diatonis_minor">Diatonik Minor</option>
                    <option value="pentatonik_mayor">Pentatonik Mayor</option>
                    <option value="pentatonik_minor">Pentatonik Minor</option>
                    <option value="pelog">Laras Pélog</option>
                    <option value="slendro">Laras Sléndro</option>
                    <option value="kustom">Bebas / Tanpa Batasan (Fleksibel)</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span>Tanda Kunci</span>
                  <select
                    value={keySigId}
                    onChange={(e) => setKeySigId(e.target.value)}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  >
                    {KEY_SIGNATURES.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.labelSimbol} (1={k.doMayor})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span>Tempo ({tempoBpm} BPM)</span>
                  <select
                    value={tempoIstilah}
                    onChange={(e) => {
                      setTempoIstilah(e.target.value);
                      const spec = getTempoTermInfo(e.target.value);
                      if (spec) setTempoBpm(spec.defaultBpm);
                    }}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  >
                    {TEMPO_TERMS.map((t) => (
                      <option key={t.istilah} value={t.istilah}>
                        {t.istilah} ({t.defaultBpm})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span>Pathet</span>
                  <select
                    value={pathet}
                    onChange={(e) => setPathet(e.target.value as Pathet)}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  >
                    <option value="nem">Nĕm</option>
                    <option value="sanga">Sångå</option>
                    <option value="manyura">Manyurå</option>
                    <option value="lima">Limå</option>
                    <option value="barang">Barang</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span>Jumlah Gatra</span>
                  <input
                    type="number"
                    min={2}
                    max={64}
                    value={gatraCount}
                    onChange={(e) => setGatraCount(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleCreateCustom}
                className="w-full py-2 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold"
              >
                Buat &amp; Mulai Menulis
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLocalFile();
                }}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Buka Komputer</span>
              </button>
              <button
                type="button"
                onClick={() => jsonRef.current?.click()}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Impor JSON</span>
              </button>
              <button
                type="button"
                onClick={() => midiRef.current?.click()}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <Music2 className="w-4 h-4" />
                <span>Impor MIDI</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClipboardImport();
                }}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <ClipboardPaste className="w-4 h-4" />
                <span>Tempel Teks</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWorksheetCreator();
                }}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Lembar Latihan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDownloadCenter();
                }}
                className="p-2.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Offline</span>
              </button>
            </div>
            <input
              ref={jsonRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  onImportJsonFile(f);
                  onClose();
                }
                e.target.value = '';
              }}
            />
            <input
              ref={midiRef}
              type="file"
              accept=".mid,.midi"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  onImportMidiFile(f);
                  onClose();
                }
                e.target.value = '';
              }}
            />
          </div>

          {/* Kolom Kanan: Templat Bawaan & Proyek Terakhir */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-sm">Templat Gending &amp; Manuskrip</h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {BUILTIN_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      const sc = p.create();
                      sc.id = genId('score');
                      sc.diperbarui = new Date().toISOString();
                      onCreateScore(sc);
                      onClose();
                    }}
                    className="w-full text-left rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B] p-2.5"
                  >
                    <div className="font-semibold">{p.nama}</div>
                    <div className="text-[11px] text-[#526075] dark:text-[#B5AB9C] truncate">
                      {p.deskripsi}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {recentScores.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Terakhir Dibuka</h3>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {recentScores.slice(0, 5).map((score) => (
                    <button
                      key={score.id}
                      type="button"
                      onClick={() => {
                        onOpenScore(score);
                        onClose();
                      }}
                      className="w-full text-left rounded-lg bg-[#EEF1F6] dark:bg-[#27221C] hover:ring-1 hover:ring-[#18181B] px-3 py-2 flex items-center justify-between"
                    >
                      <span className="font-medium truncate">{score.judul}</span>
                      <span className="text-[10px] text-[#526075] dark:text-[#B5AB9C] shrink-0">
                        {score.laras}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
