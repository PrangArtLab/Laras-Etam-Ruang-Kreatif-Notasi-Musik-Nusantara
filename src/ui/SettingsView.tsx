import { useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, FileType2, HardDrive, RefreshCw, Settings, Trash2, Upload } from 'lucide-react';
import {
  DeskTexture,
  EditorPreferences,
  Laras,
  NotationMode,
  Pathet,
  Score,
} from '../model/types';
import {
  deleteFontFromDb,
  loadSavedFontsFromDb,
  StoredFontRecord,
  uploadFontFilesToDb,
} from '../notasi/fontLoader';
import { PAPER_OPTIONS } from '../model/paper';

interface SettingsViewProps {
  prefs: EditorPreferences;
  score: Score;
  installedFonts: StoredFontRecord[];
  systemFontDetected?: boolean;
  useNativeFont: boolean;
  driveConnected?: boolean;
  driveSyncMode?: 'auto' | 'manual';
  driveFolderName?: string | null;
  driveFolderUrl?: string | null;
  isOnline?: boolean;
  isSyncing?: boolean;
  dirtyCount?: number;
  onChangeDriveSyncMode?: (mode: 'auto' | 'manual') => void;
  onSyncDriveNow?: () => void;
  onOpenDriveSettings?: () => void;
  onUpdatePrefs: (patch: Partial<EditorPreferences>) => void;
  onUpdateScoreLayout: (patch: Partial<Score>) => void;
  onToggleNativeFont: (enabled: boolean) => void;
  onFontsChanged: (fonts: StoredFontRecord[], enableNative: boolean) => void;
  onOpenAbout?: () => void;
  onOpenFontTest?: () => void;
}

export function SettingsView({
  prefs,
  score,
  installedFonts,
  systemFontDetected = false,
  useNativeFont,
  driveConnected = false,
  driveSyncMode = 'auto',
  driveFolderName = 'Laras Etam',
  driveFolderUrl = null,
  isOnline = true,
  isSyncing = false,
  dirtyCount = 0,
  onChangeDriveSyncMode,
  onSyncDriveNow,
  onOpenDriveSettings,
  onUpdatePrefs,
  onUpdateScoreLayout,
  onToggleNativeFont,
  onFontsChanged,
  onOpenAbout,
  onOpenFontTest,
}: SettingsViewProps) {
  const [fontWeightChoice, setFontWeightChoice] = useState<'auto' | '400' | '700'>('auto');
  const [fontStatus, setFontStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [isDraggingFont, setIsDraggingFont] = useState(false);
  const [isUploadingFont, setIsUploadingFont] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUploadFonts = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setFontStatus(null);
    setIsUploadingFont(true);
    try {
      const result = await uploadFontFilesToDb(files, fontWeightChoice);
      onFontsChanged(result.fonts, result.fonts.length > 0 || systemFontDetected);
      if (result.installedNames.length > 0 && result.errors.length === 0) {
        setFontStatus({
          type: 'ok',
          msg: `Berhasil memasang ${result.installedNames.join(', ')} ke penyimpanan lokal browser.`,
        });
      } else if (result.installedNames.length > 0 && result.errors.length > 0) {
        setFontStatus({
          type: 'err',
          msg: `Terpasang: ${result.installedNames.join(', ')}. Gagal: ${result.errors.join(' · ')}`,
        });
      } else {
        setFontStatus({
          type: 'err',
          msg: result.errors.join(' · ') || 'Gagal memasang berkas font.',
        });
      }
    } finally {
      setIsUploadingFont(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-4xl w-full mx-auto space-y-6 text-xs px-safe">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
          Pengaturan &amp; Font Kridhamardawa
        </h1>
        <p className="text-[#526075] dark:text-[#AEA598]">
          Sesuaikan mode penyimpanan Google Drive, tampilan editor, perilaku bawaan partitur baru, serta unggah berkas font resmi
          Kridhamardawa (.ttf).
        </p>
      </div>

      {/* Seksi Font Kridhamardawa Lokal (Paling Atas agar Mudah Diunggah) */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFont(true);
        }}
        onDragLeave={() => setIsDraggingFont(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFont(false);
          if (e.dataTransfer.files?.length) {
            void handleUploadFonts(e.dataTransfer.files);
          }
        }}
        className={`rounded-2xl border p-5 space-y-4 transition-colors ${
          isDraggingFont
            ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
            : 'border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <FileType2 className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
              <span>Font Asli Kridhamardawa (.ttf)</span>
            </h2>
            <p className="text-[#526075] dark:text-[#AEA598]">
              Pilih atau seret satu/dua berkas <code>.ttf</code> (Regular &amp; Bold sekaligus). Disimpan
              luring di perangkat agar seluruh ligatur OpenType (liga/clig/dlig/ss02) tampil presisi.
            </p>
          </div>
          {(installedFonts.length > 0 || systemFontDetected) && (
            <label className="inline-flex items-center gap-2 font-semibold shrink-0 min-h-[38px]">
              <input
                type="checkbox"
                checked={useNativeFont}
                onChange={(e) => onToggleNativeFont(e.target.checked)}
                className="accent-[#18181B] dark:accent-[#E2A875]"
              />
              <span>Aktifkan Font Kridhamardawa</span>
            </label>
          )}
        </div>

        {systemFontDetected && installedFonts.length === 0 && (
          <div className="rounded-xl bg-[#15803D]/10 text-[#15803D] dark:text-[#7CC79A] px-3.5 py-2.5 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Font <strong>Kridhamardawa</strong> dari sistem perangkat Anda terdeteksi dan aktif otomatis untuk seluruh notasi Kepatihan.
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={fontWeightChoice}
            onChange={(e) => {
              if (!e.target.value) return;
              setFontWeightChoice(e.target.value as 'auto' | '400' | '700');
            }}
            aria-label="Mode deteksi ketebalan font"
            className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="auto">Ketebalan Otomatis (Regular / Bold)</option>
            <option value="400">Regular (Weight 400)</option>
            <option value="700">Bold (Weight 700)</option>
          </select>
          <button
            type="button"
            disabled={isUploadingFont}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>{isUploadingFont ? 'Memasang Font...' : 'Unggah File .ttf Kridhamardawa'}</span>
          </button>
          {onOpenFontTest && (
            <button
              type="button"
              onClick={onOpenFontTest}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] font-medium hover:border-[#18181B] dark:hover:border-[#E2A875]"
            >
              <FileType2 className="w-4 h-4" />
              <span>Uji Karakter Font</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                void handleUploadFonts(e.target.files);
              }
              e.target.value = '';
            }}
          />
        </div>

        {fontStatus && (
          <div
            className={`rounded-xl px-3.5 py-2.5 ${
              fontStatus.type === 'err'
                ? 'bg-[#DC2626]/10 text-[#DC2626] dark:text-[#F08A80]'
                : 'bg-[#15803D]/10 text-[#15803D] dark:text-[#7CC79A]'
            }`}
          >
            {fontStatus.msg}
          </div>
        )}

        {installedFonts.length > 0 && (
          <div className="space-y-1.5">
            {installedFonts.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between rounded-xl bg-[#EEF1F6] dark:bg-[#25211D] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#7CC79A] shrink-0" />
                  <span className="font-semibold truncate">{f.name}</span>
                  <span className="text-[11px] text-[#526075] dark:text-[#AEA598] shrink-0 font-mono-tabular">
                    {f.weight === '700' ? 'Bold (700)' : 'Regular (400)'} · {(f.sizeBytes / 1024).toFixed(0)} KB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void (async () => {
                      await deleteFontFromDb(f.id);
                      const next = await loadSavedFontsFromDb();
                      onFontsChanged(next, next.length > 0 ? useNativeFont : false);
                    })();
                  }}
                  aria-label={`Hapus font ${f.name}`}
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-[#DC2626] dark:text-[#F08A80] hover:bg-[#DC2626]/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Seksi Penyimpanan Otomatis & Google Drive */}
      {(onChangeDriveSyncMode || onSyncDriveNow || onOpenDriveSettings) && (
        <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
                <span>Penyimpanan Otomatis &amp; Google Drive</span>
              </h2>
              <p className="text-[#526075] dark:text-[#AEA598]">
                Folder tujuan: <strong>{driveFolderName || 'Laras Etam'}</strong> ·{' '}
                {!isOnline
                  ? 'Perangkat luring (tersimpan lokal)'
                  : driveConnected
                  ? 'Terhubung tanpa API Key'
                  : 'Belum terhubung di sesi ini'}
                {dirtyCount > 0 ? ` · ${dirtyCount} perubahan menunggu sinkron` : ''}
              </p>
            </div>
            {driveConnected && isOnline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#15803D]/10 text-[#15803D] dark:text-[#7CC79A] text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Terhubung</span>
              </span>
            )}
          </div>

          {onChangeDriveSyncMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`cursor-pointer rounded-xl border p-3.5 space-y-1 transition-colors ${
                  driveSyncMode === 'auto'
                    ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                    : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]/60'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <input
                    type="radio"
                    name="settingsDriveSyncMode"
                    checked={driveSyncMode === 'auto'}
                    onChange={() => onChangeDriveSyncMode('auto')}
                    className="accent-[#18181B] dark:accent-[#E2A875]"
                  />
                  <span>Otomatis ke Google Drive</span>
                </div>
                <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                  Tersimpan luring di perangkat dan dicadangkan otomatis ke Google Drive saat online.
                </p>
              </label>
              <label
                className={`cursor-pointer rounded-xl border p-3.5 space-y-1 transition-colors ${
                  driveSyncMode === 'manual'
                    ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                    : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]/60'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <input
                    type="radio"
                    name="settingsDriveSyncMode"
                    checked={driveSyncMode === 'manual'}
                    onChange={() => onChangeDriveSyncMode('manual')}
                    className="accent-[#18181B] dark:accent-[#E2A875]"
                  />
                  <span>Manual (Lokal Lebih Utama)</span>
                </div>
                <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                  Semua perubahan disimpan lokal saja hingga Anda menekan tombol Sinkron Drive.
                </p>
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {onSyncDriveNow && (
              <button
                type="button"
                disabled={!isOnline || isSyncing}
                onClick={onSyncDriveNow}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold disabled:opacity-45"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan ke Drive Sekarang'}</span>
              </button>
            )}
            {onOpenDriveSettings && (
              <button
                type="button"
                onClick={onOpenDriveSettings}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Kelola Folder &amp; Tautan Drive</span>
              </button>
            )}
            {driveFolderUrl && (
              <a
                href={driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-medium"
              >
                <span>Buka Folder Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Preferensi Umum & Editor */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="space-y-1.5 block">
          <span className="font-medium">Tema Tampilan</span>
          <select
            value={prefs.tema}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({ tema: e.target.value as 'light' | 'dark' });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="light">Terang (Studio Modern Netral)</option>
            <option value="dark">Gelap (Studio Malam)</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Perilaku Saat Mulai</span>
          <select
            value={prefs.saatMulai}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({
                saatMulai: e.target.value as EditorPreferences['saatMulai'],
              });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="beranda">Selalu Tampilkan Beranda</option>
            <option value="partiturTerakhir">Buka Partitur Terakhir</option>
            <option value="partiturKosong">Buat Partitur Kosong Baru</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Notasi Bawaan</span>
          <select
            value={prefs.notasiDefault}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({ notasiDefault: e.target.value as NotationMode });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="kepatihan">Notasi Kepatihan</option>
            <option value="angka">Not Angka</option>
            <option value="gabungan">Blend (Kepatihan &amp; Angka)</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">
            {prefs.notasiDefault === 'angka' ? 'Laras / Tangga Nada Bawaan' : 'Laras & Pathet Bawaan'}
          </span>
          <div className={`grid gap-2 ${prefs.notasiDefault === 'angka' ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <select
              value={prefs.larasDefault}
              onChange={(e) => {
                if (!e.target.value) return;
                onUpdatePrefs({ larasDefault: e.target.value as Laras });
              }}
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
            >
              <option value="">Tidak memilih</option>
              <option value="pelog">Pélog</option>
              <option value="slendro">Sléndro</option>
            </select>
            {prefs.notasiDefault !== 'angka' && (
              <select
                value={prefs.pathetDefault}
                onChange={(e) => {
                  if (!e.target.value) return;
                  onUpdatePrefs({ pathetDefault: e.target.value as Pathet });
                }}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
              >
                <option value="">Tidak memilih</option>
                <option value="nem">Nĕm</option>
                <option value="sanga">Sångå</option>
                <option value="manyura">Manyurå</option>
                <option value="lima">Limå</option>
                <option value="barang">Barang</option>
              </select>
            )}
          </div>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Mode Input Durasi</span>
          <select
            value={prefs.modeInputDurasi}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({
                modeInputDurasi: e.target.value as EditorPreferences['modeInputDurasi'],
              });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="durasiSebelumNada">Durasi sebelum nada (J/K/L lalu nada)</option>
            <option value="nadaSebelumDurasi">Nada sebelum durasi</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Tekstur Meja Kanvas</span>
          <select
            value={prefs.deskTexture ?? 'klasik'}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({ deskTexture: e.target.value as DeskTexture });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="klasik">Klasik</option>
            <option value="kertas">Kertas Hangat</option>
            <option value="kayu">Kayu Jati</option>
            <option value="gelap">Gelap</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Kertas Partitur Aktif ({score.kertas})</span>
          <select
            value={score.kertas}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdateScoreLayout({ kertas: e.target.value as Score['kertas'] });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            {PAPER_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Kertas Bawaan Partitur Baru</span>
          <select
            value={prefs.kertasDefault}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({ kertasDefault: e.target.value as Score['kertas'] });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            {PAPER_OPTIONS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Kualitas Audio</span>
          <select
            value={prefs.kualitasAudio}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({ kualitasAudio: e.target.value as EditorPreferences['kualitasAudio'] });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="standar">Standar</option>
            <option value="tinggi">Tinggi (48 kHz + Reverb)</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Posisi Garis Durasi (Not Angka)</span>
          <select
            value={prefs.posisiGarisDurasi ?? 'bawah'}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({
                posisiGarisDurasi: e.target.value as 'bawah' | 'atas',
              });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="bawah">Di Bawah Angka (Indonesia Standar)</option>
            <option value="atas">Di Atas Angka</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Gaya Penanda Oktaf (Not Angka)</span>
          <select
            value={prefs.gayaOktaf ?? 'titik'}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({
                gayaOktaf: e.target.value as 'titik' | 'garis',
              });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="titik">Titik di Atas / Bawah (•)</option>
            <option value="garis">Garis Horizontal di Atas / Bawah (ˉ / ˍ)</option>
          </select>
        </label>

        <label className="space-y-1.5 block">
          <span className="font-medium">Ukuran Huruf Notasi (Not Angka)</span>
          <select
            value={prefs.ukuranHurufNotasi ?? 'sedang'}
            onChange={(e) => {
              if (!e.target.value) return;
              onUpdatePrefs({
                ukuranHurufNotasi: e.target.value as 'kecil' | 'sedang' | 'besar',
              });
            }}
            className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          >
            <option value="">Tidak memilih</option>
            <option value="kecil">Kecil (Padat)</option>
            <option value="sedang">Sedang (Standar)</option>
            <option value="besar">Besar (Mudah Dibaca)</option>
          </select>
        </label>

        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#E2E6EE] dark:border-[#322D27]">
          <label className="flex items-center gap-2.5 min-h-[38px]">
            <input
              type="checkbox"
              checked={prefs.aktifkanSs01}
              onChange={(e) => onUpdatePrefs({ aktifkanSs01: e.target.checked })}
            />
            <span>Aktifkan ss01 (simbol kolotomik tanpa angka nada)</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[38px]">
            <input
              type="checkbox"
              checked={prefs.pengingatLarasBaris}
              onChange={(e) => onUpdatePrefs({ pengingatLarasBaris: e.target.checked })}
            />
            <span>Pengingat laras di setiap baris cetak</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[38px]">
            <input
              type="checkbox"
              checked={prefs.istirahatPanjangOtomatis}
              onChange={(e) => onUpdatePrefs({ istirahatPanjangOtomatis: e.target.checked })}
            />
            <span>Istirahat panjang otomatis (Multi-Bar Rest)</span>
          </label>
          <label className="flex items-center gap-2.5 min-h-[38px]">
            <input
              type="checkbox"
              checked={prefs.tampilkanStatusBar}
              onChange={(e) => onUpdatePrefs({ tampilkanStatusBar: e.target.checked })}
            />
            <span>Tampilkan Bilah Status bawah</span>
          </label>
        </div>
      </section>

      {(onOpenAbout || onOpenFontTest) && (
        <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3EFE8]">
              Tentang Aplikasi, Kredit &amp; Pengujian Font
            </h2>
            <p className="text-[#526075] dark:text-[#AEA598]">
              Lihat lisensi font Kridhamardawa, informasi privasi, atau uji tampilan karakter notasi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenFontTest && (
              <button
                type="button"
                onClick={onOpenFontTest}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-medium whitespace-nowrap"
              >
                Uji Karakter Font
              </button>
            )}
            {onOpenAbout && (
              <button
                type="button"
                onClick={onOpenAbout}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90 whitespace-nowrap"
              >
                Tentang &amp; Privasi
              </button>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
