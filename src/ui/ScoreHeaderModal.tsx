import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  BentukGendhing,
  Irama,
  Laras,
  NotationMode,
  Pathet,
  Score,
  SistemNada,
} from '../model/types';
import { DEFAULT_ENGRAVING_RULES, getEffectiveSistemNada } from '../model/migration';
import {
  findKeySignatureByDo,
  findKeySignatureBySpec,
  findTempoTermByBpm,
  formatKeySignatureLabel,
  getTempoTermInfo,
  KEY_SIGNATURES,
  TEMPO_TERMS,
} from '../notasi/teoriAngka';

interface ScoreHeaderModalProps {
  score: Score;
  implicitBentukKolotomik: boolean;
  onToggleImplicitBentuk: (val: boolean) => void;
  onSave: (patch: Partial<Score>) => void;
  onRequestChangeLaras: (next: Laras) => void;
  onClose: () => void;
}

const BENTUK_PRESETS: Record<string, BentukGendhing> = {
  Lancaran: { nama: 'Lancaran', gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
  Ketawang: { nama: 'Ketawang', gatraPerKenong: 2, gatraPerKempul: 2, gatraPerKethuk: 1 },
  Ladrang: { nama: 'Ladrang', gatraPerKenong: 2, gatraPerKempul: 2, gatraPerKethuk: 1 },
  Gendhing: { nama: 'Gendhing', gatraPerKenong: 4, gatraPerKempul: 0, gatraPerKethuk: 2 },
  Bubaran: { nama: 'Bubaran', gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
  Srepegan: { nama: 'Srepegan', gatraPerKenong: 1, gatraPerKempul: 1, gatraPerKethuk: 1 },
};

export function ScoreHeaderModal({
  score,
  implicitBentukKolotomik,
  onToggleImplicitBentuk,
  onSave,
  onRequestChangeLaras,
  onClose,
}: ScoreHeaderModalProps) {
  const initialKeySpec = score.tandaKunci
    ? findKeySignatureBySpec(score.tandaKunci.jumlah, score.tandaKunci.jenis)
    : findKeySignatureByDo(score.nadaDasar || 'C4');

  const [judul, setJudul] = useState(score.judul);
  const [subjudul, setSubjudul] = useState(score.subjudul ?? '');
  const [pengarang, setPengarang] = useState(score.pengarang ?? '');
  const [sumber, setSumber] = useState(score.sumber ?? '');
  const [notasi, setNotasi] = useState<NotationMode>(score.notasi);
  const [sistemNada, setSistemNada] = useState<SistemNada>(getEffectiveSistemNada(score));
  const [pathet, setPathet] = useState<Pathet>(score.pathet);
  const [irama, setIrama] = useState<Irama>(score.irama);
  const [keySigId, setKeySigId] = useState(initialKeySpec.id);
  const [modeTonic, setModeTonic] = useState<'mayor' | 'minor'>(score.modeTonic ?? 'mayor');
  const [nadaDasar, setNadaDasar] = useState(score.nadaDasar || initialKeySpec.nadaDasar);
  const [tempo, setTempo] = useState(score.tempo);
  const [tempoIstilah, setTempoIstilah] = useState(
    score.tempoIstilah || findTempoTermByBpm(score.tempo).istilah
  );
  const [birama, setBirama] = useState(score.birama);
  const [bentukNama, setBentukNama] = useState(score.bentukGendhing.nama ?? 'Ladrang');
  const [tampilkanHeaderPathet, setTampilkanHeaderPathet] = useState(
    score.aturanUkiran?.tampilkanHeaderPathet ?? true
  );
  const [tampilkanKreditFont, setTampilkanKreditFont] = useState(
    score.aturanUkiran?.tampilkanKreditFont ?? true
  );

  const selectedKeySpec = KEY_SIGNATURES.find((k) => k.id === keySigId) ?? initialKeySpec;
  const selectedTempoInfo = getTempoTermInfo(tempoIstilah) ?? findTempoTermByBpm(tempo);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedTempo = Math.max(10, Math.min(240, tempo || 68));
    onSave({
      judul: judul.trim() || 'Gending Tanpa Judul',
      subjudul: subjudul.trim() || undefined,
      pengarang: pengarang.trim(),
      sumber: sumber.trim(),
      notasi,
      sistemNada,
      pathet,
      irama,
      nadaDasar,
      tandaKunci: { jumlah: selectedKeySpec.jumlah, jenis: selectedKeySpec.jenis },
      modeTonic,
      tempo: clampedTempo,
      tempoIstilah,
      birama: birama.trim() || '4/4',
      bentukGendhing: BENTUK_PRESETS[bentukNama] ?? {
        ...score.bentukGendhing,
        nama: bentukNama,
      },
      aturanUkiran: {
        ...DEFAULT_ENGRAVING_RULES,
        ...(score.aturanUkiran ?? {}),
        tampilkanHeaderPathet,
        tampilkanKreditFont,
      },
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Metadata dan Kepala Partitur"
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] p-5 shadow-2xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-[#E2E6EE] dark:border-[#3A342C] pb-3">
          <h2 className="font-display text-lg font-bold">Kepala Partitur &amp; Metadata</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal metadata"
            className="p-1 rounded hover:bg-[#EEF1F6] dark:hover:bg-[#27221C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="sm:col-span-2 space-y-1 block">
            <span className="font-medium">Judul Partitur / Gending</span>
            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>

          <label className="sm:col-span-2 space-y-1 block">
            <span className="font-medium">Subjudul / Keterangan Daerah</span>
            <input
              type="text"
              value={subjudul}
              onChange={(e) => setSubjudul(e.target.value)}
              placeholder="Contoh: Musik Vokal Kaltim • Lagu Nasional • Aransemen Baru"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Pengarang / Penyusun</span>
            <input
              type="text"
              value={pengarang}
              onChange={(e) => setPengarang(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Sumber / Naskah</span>
            <input
              type="text"
              value={sumber}
              onChange={(e) => setSumber(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Sistem &amp; Tangga Nada</span>
            <select
              value={sistemNada}
              onChange={(e) => {
                const next = e.target.value as SistemNada;
                setSistemNada(next);
                if (next === 'slendro' || next === 'pelog') {
                  onRequestChangeLaras(next);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="diatonis_umum">Diatonik Mayor (12-TET)</option>
              <option value="diatonis_minor">Diatonik Minor Asli (12-TET)</option>
              <option value="pentatonik_mayor">Pentatonik Mayor (1-2-3-5-6)</option>
              <option value="pentatonik_minor">Pentatonik Minor (6-1-2-3-5)</option>
              <option value="slendro">Laras Sléndro</option>
              <option value="pelog">Laras Pélog</option>
              <option value="kustom">Embat / Tuning Kustom</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Laras Induk</span>
            <select
              value={score.laras}
              onChange={(e) => onRequestChangeLaras(e.target.value as Laras)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="slendro">Sléndro</option>
              <option value="pelog">Pélog</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Pathet</span>
            <select
              value={pathet}
              onChange={(e) => setPathet(e.target.value as Pathet)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="nem">Nĕm</option>
              <option value="sanga">Sångå</option>
              <option value="manyura">Manyurå</option>
              <option value="lima">Limå</option>
              <option value="barang">Barang</option>
              <option value="bem">Bĕm</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Bĕntùk Gendhing</span>
            <select
              value={bentukNama}
              onChange={(e) => setBentukNama(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              {Object.keys(BENTUK_PRESETS).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Irama</span>
            <select
              value={irama}
              onChange={(e) => setIrama(e.target.value as Irama)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="">Baku (Kosong)</option>
              <option value="I">Irama I</option>
              <option value="II">Irama II</option>
              <option value="III">Irama III</option>
              <option value="IV">Irama IV</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Sistem Notasi</span>
            <select
              value={notasi}
              onChange={(e) => setNotasi(e.target.value as NotationMode)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="kepatihan">Kepatihan</option>
              <option value="angka">Not Angka</option>
              <option value="ganda">Ganda (Kepatihan + Angka)</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Tanda Kunci &amp; Nada Dasar</span>
            <select
              value={keySigId}
              onChange={(e) => {
                const nextSpec = KEY_SIGNATURES.find((k) => k.id === e.target.value);
                if (nextSpec) {
                  setKeySigId(nextSpec.id);
                  setNadaDasar(nextSpec.nadaDasar);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              {KEY_SIGNATURES.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.labelSimbol} — 1 = {k.doMayor} / 6 = {k.laMinor}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">
              Pusat Tonika (
              {formatKeySignatureLabel({
                nadaDasar,
                tandaKunci: { jumlah: selectedKeySpec.jumlah, jenis: selectedKeySpec.jenis },
                modeTonic,
              })}
              )
            </span>
            <select
              value={modeTonic}
              onChange={(e) => setModeTonic(e.target.value as 'mayor' | 'minor')}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              <option value="mayor">Mayor (1 = Do)</option>
              <option value="minor">Minor Relatif (6 = La)</option>
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Istilah Tempo ({selectedTempoInfo.rentangLabel})</span>
            <select
              value={tempoIstilah}
              onChange={(e) => {
                const nextTerm = e.target.value;
                setTempoIstilah(nextTerm);
                const spec = getTempoTermInfo(nextTerm);
                if (spec && (tempo < spec.minBpm || tempo > spec.maxBpm)) {
                  setTempo(spec.defaultBpm);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            >
              {TEMPO_TERMS.map((t) => (
                <option key={t.istilah} value={t.istilah}>
                  {t.istilah} ({t.rentangLabel})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Tempo (BPM)</span>
            <input
              type="number"
              min={10}
              max={240}
              value={tempo}
              onChange={(e) => {
                const nextBpm = Number(e.target.value);
                setTempo(nextBpm);
                if (nextBpm >= 10) {
                  setTempoIstilah(findTempoTermByBpm(nextBpm).istilah);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>

          <label className="space-y-1 block">
            <span className="font-medium">Birama</span>
            <input
              type="text"
              value={birama}
              onChange={(e) => setBirama(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] bg-[#F5F7FA] dark:bg-[#27221C]"
            />
          </label>
        </div>

        <div className="space-y-1.5 border-t border-[#E2E6EE] dark:border-[#3A342C] pt-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={tampilkanHeaderPathet}
              onChange={(e) => setTampilkanHeaderPathet(e.target.checked)}
            />
            <span>Tampilkan header Pathet, Bĕntùk, &amp; Irama di kanvas cetak</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={tampilkanKreditFont}
              onChange={(e) => setTampilkanKreditFont(e.target.checked)}
            />
            <span>Tampilkan kredit aksara Kridhamardawa di kaki halaman</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={implicitBentukKolotomik}
              onChange={(e) => onToggleImplicitBentuk(e.target.checked)}
            />
            <span>Terapkan struktur kolotomik implisit saat memutar audio sesuai Bĕntùk</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E6EE] dark:border-[#3A342C]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C]"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
