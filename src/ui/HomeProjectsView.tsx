import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Download,
  ExternalLink,
  FilePlus2,
  FolderOpen,
  HardDrive,
  Link2,
  Music2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
} from 'lucide-react';
import { Laras, NotationMode, Score } from '../model/types';
import { formatScoreSummaryMeta } from '../model/notationContext';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { PWAInstallButton } from './PWAInstallAndOffline';

interface HomeProjectsViewProps {
  currentScoreId: string;
  projects: Score[];
  isLoading: boolean;
  loadError: string | null;
  dirtyProjectIds?: string[];
  driveConnected?: boolean;
  driveFolderUrl?: string | null;
  driveFolderName?: string | null;
  driveSyncMode?: 'auto' | 'manual';
  isOnline?: boolean;
  isSyncing?: boolean;
  onSyncNow?: () => void;
  onConnectDrive?: () => void;
  onChangeDriveSyncMode?: (mode: 'auto' | 'manual') => void;
  onApplyDriveFolderLink?: (rawUrl: string) => Promise<void> | void;
  onRetryLoad: () => void;
  onOpenScore: (score: Score) => void;
  onDeleteProject: (id: string) => void;
  onOpenLocalFileSystem: () => void;
  onImportJsonFile: (file: File) => void;
  onImportMidiFile: (file: File) => void;
  onOpenClipboardImport: () => void;
  onGoToAccount: () => void;
  onOpenDownloadCenter: () => void;
  onOpenQuickStart: () => void;
}

export function HomeProjectsView({
  currentScoreId,
  projects,
  isLoading,
  loadError,
  dirtyProjectIds = [],
  driveConnected = false,
  driveFolderUrl = null,
  driveFolderName = 'Laras Etam',
  driveSyncMode = 'auto',
  isOnline = true,
  isSyncing = false,
  onSyncNow,
  onConnectDrive,
  onChangeDriveSyncMode,
  onApplyDriveFolderLink,
  onRetryLoad,
  onOpenScore,
  onDeleteProject,
  onOpenLocalFileSystem,
  onImportJsonFile,
  onImportMidiFile,
  onOpenClipboardImport,
  onGoToAccount,
  onOpenDownloadCenter,
  onOpenQuickStart,
}: HomeProjectsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterNotasi, setFilterNotasi] = useState<'semua' | NotationMode>('semua');
  const [filterLaras, setFilterLaras] = useState<'semua' | Laras>('semua');
  const [sortBy, setSortBy] = useState<'diperbarui' | 'judul'>('diperbarui');
  const [driveLinkInput, setDriveLinkInput] = useState(driveFolderUrl ?? '');
  const [driveLinkBusy, setDriveLinkBusy] = useState(false);
  const [driveLinkFeedback, setDriveLinkFeedback] = useState<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const midiInputRef = useRef<HTMLInputElement>(null);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = projects.filter((score) => {
      if (filterNotasi !== 'semua' && score.notasi !== filterNotasi) return false;
      if (filterLaras !== 'semua' && score.laras !== filterLaras) return false;
      if (!q) return true;
      return (
        score.judul.toLowerCase().includes(q) ||
        (score.pengarang ?? '').toLowerCase().includes(q) ||
        (score.bentukGendhing.nama ?? '').toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'judul') {
        return a.judul.localeCompare(b.judul, 'id');
      }
      return new Date(b.diperbarui).getTime() - new Date(a.diperbarui).getTime();
    });
  }, [projects, searchQuery, filterNotasi, filterLaras, sortBy]);

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-6xl w-full mx-auto space-y-8 px-safe">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-[0_1px_3px_rgba(15,23,42,0.05),0_8px_24px_rgba(15,23,42,0.03)] dark:shadow-none p-5 sm:p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E2A875] tracking-wide uppercase">
            <Music2 className="w-4 h-4 shrink-0" />
            <span>Studio Kreatif Notasi Musik Nusantara</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3EFE8]">
            Laras Etam — Ruang Kreatif Notasi Musik Nusantara
          </h1>
          <p className="text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed">
            Susun, dengarkan, dan ekspor partitur notasi angka secara rapi dari Windows, Mac, tablet,
            hingga ponsel Anda. Seluruh proyek tersimpan luring di perangkat dan dicadangkan mandiri ke Google Drive Anda.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={onOpenQuickStart}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Buat Partitur Baru</span>
            </button>
            <button
              type="button"
              onClick={onOpenLocalFileSystem}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-medium hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
            >
              <FolderOpen className="w-4 h-4 shrink-0" />
              <span>Buka File</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-medium hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
            >
              <FilePlus2 className="w-4 h-4 shrink-0" />
              <span>Impor JSON</span>
            </button>
            <button
              type="button"
              onClick={() => midiInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-medium hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
            >
              <Music2 className="w-4 h-4 shrink-0" />
              <span>Impor MIDI</span>
            </button>
            <button
              type="button"
              onClick={onOpenClipboardImport}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-medium hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
            >
              <ClipboardPaste className="w-4 h-4 shrink-0" />
              <span>Tempel Teks Not</span>
            </button>
            <button
              type="button"
              onClick={onOpenDownloadCenter}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs font-medium hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Unduh Versi Offline</span>
            </button>
          </div>
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportJsonFile(f);
              e.target.value = '';
            }}
          />
          <input
            ref={midiInputRef}
            type="file"
            accept=".mid,.midi"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportMidiFile(f);
              e.target.value = '';
            }}
          />
        </div>

        <div className="shrink-0 flex flex-row lg:flex-col items-center justify-between lg:justify-center gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E2E6EE] dark:border-[#322D27]">
          <img
            src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
            alt="Logo Laras Etam"
            className="h-20 sm:h-28 w-auto object-contain drop-shadow-[0_4px_12px_rgba(24,21,18,0.12)] dark:drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
          />
          <PWAInstallButton />
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {driveConnected ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#15803D] dark:text-[#7CC79A] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Drive &ldquo;{driveFolderName || 'Laras Etam'}&rdquo;</span>
              </span>
            ) : onConnectDrive && isOnline ? (
              <button
                type="button"
                onClick={onConnectDrive}
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#18181B]/35 dark:border-[#E2A875]/35 text-[11px] font-medium hover:bg-[#18181B]/10"
              >
                Hubungkan Google Drive
              </button>
            ) : null}

            {onChangeDriveSyncMode && (
              <button
                type="button"
                onClick={() => onChangeDriveSyncMode(driveSyncMode === 'auto' ? 'manual' : 'auto')}
                title="Klik untuk mengganti mode sinkronisasi Google Drive (Otomatis / Manual)"
                className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                  driveSyncMode === 'auto'
                    ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-[#7CC79A]'
                    : 'border-[#E2E6EE] dark:border-[#322D27] text-[#526075] dark:text-[#AEA598] hover:border-[#18181B]'
                }`}
              >
                <span>{driveSyncMode === 'auto' ? 'Auto Drive: Aktif' : 'Auto Drive: Manual'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGoToAccount}
              title="Kelola folder tujuan dan pengaturan Google Drive"
              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[11px] font-medium hover:border-[#18181B] dark:hover:border-[#E2A875]"
            >
              <Settings className="w-3 h-3" />
              <span>Kelola Drive</span>
            </button>

            {driveFolderUrl && (
              <a
                href={driveFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#526075] dark:text-[#AEA598] hover:underline px-1"
              >
                <span>Buka Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {onSyncNow && (
              <button
                type="button"
                disabled={!isOnline || isSyncing}
                onClick={onSyncNow}
                className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[11px] font-medium hover:border-[#18181B] disabled:opacity-45"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>
                  {isSyncing
                    ? 'Menyinkron...'
                    : dirtyProjectIds.length > 0
                    ? `Sinkron Drive (${dirtyProjectIds.length})`
                    : 'Sinkron Drive'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Daftar Proyek Tersimpan */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Proyek Partitur Anda ({projects.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-2 text-xs">
            <div className="relative sm:col-span-2 lg:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#526075] dark:text-[#AEA598]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul partitur atau gending..."
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] focus:outline-none focus:border-[#18181B] dark:focus:border-[#E2A875]"
              />
            </div>
            <select
              value={filterNotasi}
              onChange={(e) => setFilterNotasi(e.target.value as 'semua' | NotationMode)}
              aria-label="Filter jenis notasi"
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815]"
            >
              <option value="semua">Semua Notasi</option>
              <option value="kepatihan">Kepatihan</option>
              <option value="angka">Not Angka</option>
              <option value="gabungan">Blend</option>
              <option value="ganda">Ganda</option>
            </select>
            <select
              value={filterLaras}
              onChange={(e) => setFilterLaras(e.target.value as 'semua' | Laras)}
              aria-label="Filter laras"
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815]"
            >
              <option value="semua">Semua Laras</option>
              <option value="pelog">Pélog</option>
              <option value="slendro">Sléndro</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'diperbarui' | 'judul')}
              aria-label="Urutkan partitur"
              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] sm:col-span-2 lg:col-span-1"
            >
              <option value="diperbarui">Terbaru Diubah</option>
              <option value="judul">Urut Judul A–Z</option>
            </select>
          </div>
        </div>

        {/* Panduan Tenang Pengaturan Tautan Folder Google Drive */}
        {loadError && (
          <div className="rounded-2xl border border-[#B45309]/35 bg-[#FFFBEB]/90 dark:bg-[#251E14] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#B45309]/12 dark:bg-[#E2A875]/15 flex items-center justify-center shrink-0">
                <HardDrive className="w-5 h-5 text-[#B45309] dark:text-[#F0C070]" />
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
                  Pengaturan Tautan Folder Google Drive Diperlukan
                </h3>
                <p className="text-xs text-[#92400E] dark:text-[#F0C070] leading-relaxed">
                  {loadError}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#B45309]/20 bg-white/80 dark:bg-[#1A1815]/90 p-3.5 space-y-2 text-xs text-[#334155] dark:text-[#D9D0C3]">
              <p className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
                Langkah menautkan folder Google Drive Anda:
              </p>
              <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                <li>
                  Buka Google Drive Anda lalu pilih atau buat folder khusus partitur (atau biarkan kolom di bawah kosong agar aplikasi menyiapkan folder bawaan <span className="font-semibold">&ldquo;Laras Etam&rdquo;</span>).
                </li>
                <li>
                  Salin tautan folder Google Drive dari bilah alamat browser (contoh: <span className="font-mono text-[11px]">https://drive.google.com/drive/folders/...</span>).
                </li>
                <li>
                  Tempel tautan folder Google Drive pada kolom di bawah, lalu tekan <span className="font-semibold">Tautkan &amp; Sinkronkan</span>.
                </li>
              </ol>
            </div>

            {onApplyDriveFolderLink && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setDriveLinkBusy(true);
                  setDriveLinkFeedback(null);
                  try {
                    await onApplyDriveFolderLink(driveLinkInput);
                  } catch (err) {
                    setDriveLinkFeedback(
                      err instanceof Error
                        ? err.message
                        : 'Tautan folder Google Drive belum dapat dihubungkan. Periksa kembali tautan yang ditempel.'
                    );
                  } finally {
                    setDriveLinkBusy(false);
                  }
                }}
                className="space-y-2.5"
              >
                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
                    Tautan Folder Google Drive (opsional, kosongkan untuk folder bawaan Laras Etam)
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={driveLinkInput}
                      onChange={(e) => {
                        setDriveLinkInput(e.target.value);
                        setDriveLinkFeedback(null);
                      }}
                      placeholder="https://drive.google.com/drive/folders/..."
                      className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-xs text-[#0F172A] dark:text-[#F3EFE8] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#B45309] dark:focus:border-[#E2A875]"
                    />
                    <button
                      type="submit"
                      disabled={driveLinkBusy || !isOnline}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] text-xs font-semibold hover:opacity-90 disabled:opacity-50 shrink-0"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{driveLinkBusy ? 'Menautkan...' : 'Tautkan & Sinkronkan'}</span>
                    </button>
                  </div>
                </label>

                {driveLinkFeedback && (
                  <p className="text-[11px] text-[#92400E] dark:text-[#F0C070] leading-relaxed">
                    {driveLinkFeedback}
                  </p>
                )}
              </form>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#B45309]/15">
              <p className="text-[11px] text-[#526075] dark:text-[#AEA598]">
                Partitur lokal di perangkat Anda tetap aman dan dapat langsung dibuka di bawah ini.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onGoToAccount}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-[#B45309]/35 bg-white/80 dark:bg-[#1A1815] text-xs font-medium text-[#0F172A] dark:text-[#F3EFE8] hover:border-[#B45309]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Kelola Drive</span>
                </button>
                <button
                  type="button"
                  onClick={onRetryLoad}
                  disabled={!isOnline || isSyncing}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-xs font-medium text-[#0F172A] dark:text-[#F3EFE8] hover:border-[#18181B] disabled:opacity-45"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>Coba Sinkron Lagi</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Daftar Partitur Lokal (tetap tampil meski sinkronisasi Drive perlu diatur) */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-32 rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-4 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2E6EE] dark:border-[#322D27] bg-white/70 dark:bg-[#1A1815]/70 p-8 text-center space-y-2">
            <p className="text-sm font-medium">Belum ada partitur tersimpan.</p>
            <p className="text-xs text-[#526075] dark:text-[#AEA598]">
              Tekan &ldquo;Buat Partitur Baru&rdquo; untuk memulai dari lembaran kosong, atau buka berkas JSON/MIDI dari perangkat Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((score) => {
              const isCurrent = score.id === currentScoreId;
              const isDirty = dirtyProjectIds.includes(score.id);
              return (
                <div
                  key={score.id}
                  className={`rounded-2xl border bg-white dark:bg-[#1A1815] p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors ${
                    isCurrent
                      ? 'border-[#18181B] dark:border-[#E2A875]'
                      : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-lg leading-snug truncate text-[#0F172A] dark:text-[#F3EFE8]">
                        {score.judul || 'Partitur Tanpa Judul'}
                      </h3>
                      <span
                        title={
                          isDirty
                            ? 'Tersimpan lokal — menunggu cadangan ke Google Drive'
                            : driveConnected
                            ? 'Tersimpan luring & tercadangkan ke Google Drive'
                            : 'Tersimpan luring di perangkat'
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#526075] dark:text-[#AEA598] shrink-0 pt-0.5"
                      >
                        {isDirty ? (
                          <>
                            <HardDrive className="w-3.5 h-3.5 text-[#B45309] dark:text-[#F0C070]" />
                            <span className="text-[#B45309] dark:text-[#F0C070]">Antre Drive</span>
                          </>
                        ) : driveConnected ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#7CC79A]" />
                            <span>Lokal + Drive</span>
                          </>
                        ) : (
                          <>
                            <HardDrive className="w-3.5 h-3.5" />
                            <span>Lokal</span>
                          </>
                        )}
                      </span>
                    </div>
                    <p className="text-xs text-[#526075] dark:text-[#AEA598] font-mono-tabular">
                      {formatScoreSummaryMeta(score)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#E2E6EE]/70 dark:border-[#322D27]/70">
                    <span className="text-[11px] font-mono-tabular text-[#526075] dark:text-[#AEA598]">
                      {new Date(score.diperbarui).toLocaleDateString('id-ID')}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onDeleteProject(score.id)}
                        aria-label={`Hapus ${score.judul}`}
                        className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#E2E6EE] dark:border-[#322D27] text-[#DC2626] dark:text-[#F08A80] hover:bg-[#DC2626]/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenScore(score)}
                        className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] text-xs font-semibold hover:opacity-90 transition-opacity"
                      >
                        {isCurrent ? 'Lanjutkan' : 'Buka'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Kredit Sistem & Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 flex flex-col items-center sm:items-start gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}images/prangart-lab-logo.png`}
            alt="Logo PrangArt Lab"
            className="h-12 sm:h-14 w-auto object-contain dark:invert drop-shadow-[0_2px_6px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
          />
          <img
            src={`${import.meta.env.BASE_URL}images/tajau-logo.png`}
            alt="Logo Tajau Cultural Archives"
            className="h-12 sm:h-14 w-auto object-contain drop-shadow-[0_2px_6px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
          />
        </div>
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-xs font-semibold text-[#18181B] dark:text-[#E2A875]">
            Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives
          </div>
          <p className="text-xs text-[#526075] dark:text-[#AEA598] leading-relaxed">
            {KRIDHAMARDAWA_CREDIT}
          </p>
        </div>
      </section>
    </main>
  );
}
