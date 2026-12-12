import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  FolderCheck,
  HardDrive,
  Link2,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
  WifiOff,
} from 'lucide-react';
import {
  connectGoogleDrive,
  formatFirebaseAuthError,
  getCachedDriveAccessToken,
} from '../account/authService';
import {
  DRIVE_FOLDER_NAME,
  DriveSyncMode,
  DriveUserSetup,
  ensureLarasEtamFolder,
  parseGoogleDriveFolderInput,
  verifyDriveFolderAccess,
} from '../account/googleDriveStore';

interface DriveSetupGateViewProps {
  user: User | null;
  uid: string;
  displayName: string | null;
  email: string | null;
  darkMode: boolean;
  isOnline: boolean;
  onToggleDarkMode: () => void;
  onDriveConnected?: (token: string | null) => Promise<void> | void;
  onCompleteSetup: (setup: DriveUserSetup) => void;
  onLogout: () => void;
}

export function DriveSetupGateView({
  user,
  uid,
  displayName,
  email,
  darkMode,
  isOnline,
  onToggleDarkMode,
  onDriveConnected,
  onCompleteSetup,
  onLogout,
}: DriveSetupGateViewProps) {
  const [syncMode, setSyncMode] = useState<DriveSyncMode>('auto');
  const [folderLinkInput, setFolderLinkInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [driveReady, setDriveReady] = useState(false);
  const [folderId, setFolderId] = useState<string | undefined>(undefined);
  const [folderName, setFolderName] = useState<string>(DRIVE_FOLDER_NAME);
  const [folderUrl, setFolderUrl] = useState<string | undefined>(undefined);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Jika token Google Drive sudah aktif, langsung siapkan folder tanpa perlu klik tambahan
  useEffect(() => {
    const token = getCachedDriveAccessToken();
    if (!token || !isOnline || driveReady) return;
    let cancelled = false;
    setBusy(true);
    void ensureLarasEtamFolder(token)
      .then(async (folder) => {
        if (cancelled) return;
        setFolderId(folder.folderId);
        setFolderName(folder.folderName || DRIVE_FOLDER_NAME);
        setFolderUrl(folder.webViewLink);
        setDriveReady(true);
        await onDriveConnected?.(token);
      })
      .catch(() => {
        // Pengguna tetap dapat menekan tombol Hubungkan secara manual
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOnline, driveReady, onDriveConnected]);

  const handleConnectDrive = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const parsedLink = folderLinkInput.trim()
        ? parseGoogleDriveFolderInput(folderLinkInput)
        : null;
      if (folderLinkInput.trim() && !parsedLink) {
        setStatusMsg({
          type: 'err',
          text: 'Format tautan folder Google Drive belum sesuai. Buka folder di Google Drive, salin alamat URL (contoh: https://drive.google.com/drive/folders/...), lalu tempelkan ke kolom di atas.',
        });
        return;
      }

      const tok = getCachedDriveAccessToken() ?? (await connectGoogleDrive(user));
      if (!tok) {
        setStatusMsg({
          type: 'err',
          text: 'Izin Google Drive belum aktif. Tekan tombol hubungkan, pilih akun Google Anda, lalu setujui akses.',
        });
        return;
      }

      if (parsedLink) {
        const verified = await verifyDriveFolderAccess(tok, parsedLink.folderId);
        setFolderId(verified.folderId);
        setFolderName(verified.folderName);
        setFolderUrl(verified.webViewLink);
        setDriveReady(true);
        await onDriveConnected?.(tok);
        setStatusMsg({
          type: 'ok',
          text: `Folder "${verified.folderName}" berhasil ditautkan dan siap disinkronkan.`,
        });
      } else {
        const folder = await ensureLarasEtamFolder(tok);
        setFolderId(folder.folderId);
        setFolderName(folder.folderName || DRIVE_FOLDER_NAME);
        setFolderUrl(folder.webViewLink);
        setDriveReady(true);
        await onDriveConnected?.(tok);
        setStatusMsg({
          type: 'ok',
          text: `Folder "${folder.folderName || DRIVE_FOLDER_NAME}" di Google Drive Anda sudah siap digunakan.`,
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal menghubungkan Google Drive.'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAndEnter = () => {
    const setup: DriveUserSetup = {
      uid,
      configuredAt: new Date().toISOString(),
      folderName: folderName || DRIVE_FOLDER_NAME,
      folderId,
      folderUrl,
      syncMode: isOnline ? syncMode : 'manual',
      deferredOffline: !isOnline && !driveReady,
    };
    onCompleteSetup(setup);
  };

  const handleSkipLocalForNow = () => {
    onCompleteSetup({
      uid,
      configuredAt: new Date().toISOString(),
      folderName: DRIVE_FOLDER_NAME,
      syncMode: 'manual',
      deferredOffline: true,
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F7FA] dark:bg-[#11100E] text-[#0F172A] dark:text-[#F3EFE8] pt-safe pb-safe px-safe">
      <header className="h-14 px-4 sm:px-6 border-b border-[#E2E6EE] dark:border-[#322D27] bg-white/90 dark:bg-[#1A1815]/90 backdrop-blur flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
            alt="Logo Laras Etam"
            className="h-8 w-auto object-contain shrink-0"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-base tracking-wide text-[#18181B] dark:text-[#E2A875]">
              Laras Etam
            </span>
            <span className="text-[11px] text-[#526075] dark:text-[#AEA598]">
              Tautan Google Drive 1-Klik
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815]"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-medium text-[#DC2626] dark:text-[#F08A80] hover:bg-[#DC2626]/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:shadow-none p-5 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E2A875] uppercase tracking-wide">
              <ShieldCheck className="w-4 h-4" />
              <span>Tanpa API Key · Cukup 1 Klik Izinkan Google</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
              Hubungkan Google Drive Anda
            </h1>
            <p className="text-xs sm:text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed">
              Halo <strong>{displayName || email || 'Musisi'}</strong>. Anda tidak perlu membuat API Key atau pengaturan teknis apa pun—cukup klik tombol di bawah untuk mengizinkan Laras Etam menyimpan cadangan partitur ke folder{' '}
              <strong>&ldquo;{folderName}&rdquo;</strong> di Google Drive pribadi Anda.
            </p>
          </div>

          {/* Langkah 1: Tautkan Folder Google Drive */}
          <section className="rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
                  <span>1. Hubungkan Folder Google Drive &ldquo;{folderName}&rdquo;</span>
                </div>
                <p className="text-[11px] text-[#526075] dark:text-[#AEA598]">
                  Aplikasi hanya mengakses folder/file buatan Laras Etam saja, bukan seluruh isi Google Drive Anda.
                </p>
              </div>
              {driveReady && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#15803D]/15 text-[#15803D] dark:text-[#7CC79A] text-[11px] font-semibold shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Terhubung</span>
                </span>
              )}
            </div>

            {isOnline && (
              <div className="space-y-1">
                <label className="flex items-center gap-1.5 text-[11px] font-medium text-[#526075] dark:text-[#AEA598]">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Tempel tautan folder Google Drive yang sudah dibuka (opsional, kosongkan untuk folder otomatis)</span>
                </label>
                <input
                  type="url"
                  value={folderLinkInput}
                  onChange={(e) => setFolderLinkInput(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-xs"
                />
              </div>
            )}

            {!isOnline ? (
              <div className="flex items-center gap-2 rounded-lg border border-[#B45309]/40 bg-[#B45309]/10 px-3 py-2 text-xs text-[#B45309] dark:text-[#F0C070]">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span>
                  Perangkat sedang luring. Anda dapat langsung menggunakan studio secara offline dan menghubungkan Google Drive nanti dari halaman Akun.
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleConnectDrive()}
                  className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 ${
                    driveReady
                      ? 'border border-[#15803D]/50 bg-white dark:bg-[#1A1815] text-[#15803D] dark:text-[#7CC79A]'
                      : 'bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] hover:opacity-90'
                  }`}
                >
                  {busy ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : driveReady ? (
                    <FolderCheck className="w-4 h-4" />
                  ) : (
                    <HardDrive className="w-4 h-4" />
                  )}
                  <span>
                    {busy
                      ? 'Menyiapkan Folder...'
                      : driveReady
                      ? `Folder "${folderName}" Siap`
                      : folderLinkInput.trim()
                      ? 'Tautkan Folder & Hubungkan Drive'
                      : 'Hubungkan Google Drive (1-Klik)'}
                  </span>
                </button>
                {folderUrl && (
                  <a
                    href={folderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-xs font-medium hover:border-[#18181B]"
                  >
                    <span>Lihat Folder di Drive</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </section>

          {/* Langkah 2: Pilih Mode Sinkronisasi */}
          <section className="space-y-2.5">
            <div className="text-xs font-bold">2. Pilih Mode Penyimpanan &amp; Cadangan</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label
                className={`cursor-pointer rounded-xl border p-3.5 space-y-1 transition-colors ${
                  syncMode === 'auto'
                    ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                    : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]/60'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <input
                    type="radio"
                    name="driveSyncMode"
                    checked={syncMode === 'auto'}
                    onChange={() => setSyncMode('auto')}
                    className="accent-[#18181B] dark:accent-[#E2A875]"
                  />
                  <span>Otomatis ke Google Drive</span>
                </div>
                <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                  Tetap tersimpan luring di perangkat, lalu dicadangkan otomatis ke Google Drive saat internet tersedia.
                </p>
              </label>

              <label
                className={`cursor-pointer rounded-xl border p-3.5 space-y-1 transition-colors ${
                  syncMode === 'manual'
                    ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                    : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B]/60'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <input
                    type="radio"
                    name="driveSyncMode"
                    checked={syncMode === 'manual'}
                    onChange={() => setSyncMode('manual')}
                    className="accent-[#18181B] dark:accent-[#E2A875]"
                  />
                  <span>Manual (Lokal Lebih Utama)</span>
                </div>
                <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                  Semua partitur dikerjakan luring 100%; unggah ke Google Drive hanya berjalan saat Anda menekan tombol Sinkron Drive.
                </p>
              </label>
            </div>
          </section>

          {statusMsg && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs space-y-1.5 ${
                statusMsg.type === 'err'
                  ? 'border-[#B45309]/40 bg-[#FFFBEB] dark:bg-[#251E14] text-[#92400E] dark:text-[#F0C070]'
                  : 'border-[#15803D]/35 bg-[#15803D]/10 text-[#15803D] dark:text-[#7CC79A]'
              }`}
            >
              <div className="font-semibold">
                {statusMsg.type === 'err' ? 'Panduan Tautan Google Drive' : 'Google Drive Siap'}
              </div>
              <p className="leading-relaxed">{statusMsg.text}</p>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-[#E2E6EE] dark:border-[#322D27]">
            <button
              type="button"
              disabled={busy}
              onClick={handleSkipLocalForNow}
              className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] text-xs font-semibold text-[#18181B] dark:text-[#E2A875] bg-[#F5F7FA] dark:bg-[#25211D] hover:border-[#18181B] hover:bg-[#EEF1F6] transition-colors disabled:opacity-45"
            >
              Gunakan Penyimpanan Lokal Instan (Tanpa Drive)
            </button>
            <button
              type="button"
              disabled={busy || (isOnline && !driveReady)}
              onClick={handleSaveAndEnter}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] text-xs font-semibold hover:opacity-90 disabled:opacity-45 shrink-0"
            >
              <span>
                {!isOnline && !driveReady
                  ? 'Lanjutkan Mode Luring'
                  : 'Simpan & Masuk Studio'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
