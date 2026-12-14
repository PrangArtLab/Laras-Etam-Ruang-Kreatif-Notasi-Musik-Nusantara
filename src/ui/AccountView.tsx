import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  HardDrive,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  changeUserPassword,
  clearVerifiedSessionCache,
  connectGoogleDrive,
  formatFirebaseAuthError,
  getCachedDriveAccessToken,
  logoutUser,
  reauthenticateCurrentUser,
  refreshAuthUser,
  resendVerificationEmail,
} from '../account/authService';
import {
  clearDriveUserSetup,
  DRIVE_FOLDER_NAME,
  DriveSyncMode,
  DriveUserSetup,
  ensureLarasEtamFolder,
  parseGoogleDriveFolderInput,
  verifyDriveFolderAccess,
} from '../account/googleDriveStore';
import {
  clearGuestProjects,
  exportFullWorkspaceBackup,
} from '../editor/storage';

interface AccountViewProps {
  user: User | null;
  offlineSessionName?: string | null;
  offlineSessionEmail?: string | null;
  localProjectCount: number;
  driveConnected?: boolean;
  driveFolderUrl?: string | null;
  driveSetup?: DriveUserSetup | null;
  dirtyCount?: number;
  isOnline?: boolean;
  onUpdateDriveSyncMode?: (mode: DriveSyncMode) => void;
  onUpdateDriveFolder?: (folder: {
    folderId?: string;
    folderName: string;
    folderUrl?: string;
  }) => void;
  onDriveConnected?: (token: string | null) => Promise<void> | void;
  onSyncNow?: () => Promise<void> | void;
  onRefreshUser?: (u: User) => Promise<void> | void;
  onAccountDeleted: () => void;
}

export function AccountView({
  user,
  offlineSessionName = null,
  offlineSessionEmail = null,
  localProjectCount,
  driveConnected = false,
  driveFolderUrl = null,
  driveSetup = null,
  dirtyCount = 0,
  isOnline = true,
  onUpdateDriveSyncMode,
  onUpdateDriveFolder,
  onDriveConnected,
  onSyncNow,
  onRefreshUser,
  onAccountDeleted,
}: AccountViewProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [folderLinkInput, setFolderLinkInput] = useState(driveFolderUrl || driveSetup?.folderUrl || '');

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [deleteWord, setDeleteWord] = useState('');
  const [deletePass, setDeletePass] = useState('');

  const usesPassword = Boolean(user?.providerData.some((p) => p.providerId === 'password'));

  const handleExportLocalArchive = async () => {
    try {
      const dump = await exportFullWorkspaceBackup();
      const blob = new Blob([JSON.stringify(dump, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laras-etam-arsip-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg({ type: 'ok', text: 'Arsip seluruh partitur dan pengaturan berhasil diunduh.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal mengekspor arsip data.',
      });
    }
  };

  if (!user && offlineSessionEmail && !isOnline) {
    return (
      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-3xl w-full mx-auto space-y-5 text-xs px-safe">
        <div className="rounded-2xl border border-[#B45309]/40 bg-white dark:bg-[#1E1A16] p-6 space-y-3">
          <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Sesi Luring Aktif
          </h1>
          <p className="text-[#526075] dark:text-[#B5AB9C]">
            Masuk sebagai <strong>{offlineSessionName || offlineSessionEmail}</strong> ({offlineSessionEmail}).
          </p>
          <p className="text-[11px] text-[#526075] dark:text-[#B5AB9C]">
            Perangkat sedang luring. {localProjectCount} partitur tersimpan aman di penyimpanan lokal perangkat dan siap dicadangkan ke folder Google Drive &ldquo;{DRIVE_FOLDER_NAME}&rdquo; setelah koneksi internet tersedia ({dirtyCount} antre cadangan).
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => void handleExportLocalArchive()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Arsip Lokal (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => void logoutUser()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[#DC2626]/40 text-[#DC2626] dark:text-[#F08A80] font-semibold"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar dari Sesi Lokal</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!user && !offlineSessionEmail) {
    return (
      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-3xl w-full mx-auto text-xs px-safe">
        <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-6 space-y-2">
          <h1 className="font-display text-xl font-bold">Profil &amp; Google Drive</h1>
          <p className="text-[#526075] dark:text-[#AEA598]">
            Silakan masuk terlebih dahulu untuk melihat informasi akun dan pengaturan Google Drive Anda.
          </p>
        </div>
      </main>
    );
  }

  const effectiveDisplayName = user?.displayName || offlineSessionName || 'Pengguna Laras Etam';
  const effectiveEmail = user?.email || offlineSessionEmail || '';
  const effectiveEmailVerified = Boolean(user ? user.emailVerified : offlineSessionEmail);
  const syncMode: DriveSyncMode = driveSetup?.syncMode ?? 'auto';

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-3xl w-full mx-auto space-y-6 text-xs px-safe">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Profil &amp; Penyimpanan Google Drive
          </h1>
          <p className="text-[#526075] dark:text-[#AEA598]">
            {effectiveDisplayName} · {effectiveEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logoutUser()}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#DC2626] text-[#DC2626] dark:text-[#F08A80] font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Status Akun Autentikasi */}
      {!effectiveEmailVerified && user ? (
        <div className="rounded-xl border border-[#B45309]/50 bg-[#B45309]/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-[#B45309] dark:text-[#F0C070]">
            <Mail className="w-4 h-4" />
            <span>Email Belum Diverifikasi</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Verifikasi alamat email Anda melalui tautan yang kami kirim agar sesi luring offline dapat diaktifkan penuh.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void (async () => {
                  await resendVerificationEmail(user);
                  setStatusMsg({ type: 'ok', text: 'Email verifikasi dikirim ulang.' });
                })();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#B45309] text-white font-semibold"
            >
              Kirim Ulang Verifikasi
            </button>
            <button
              type="button"
              onClick={() => {
                void (async () => {
                  const refreshed = await refreshAuthUser(user);
                  if (refreshed.emailVerified) {
                    await onRefreshUser?.(refreshed);
                    setStatusMsg({ type: 'ok', text: 'Email terverifikasi!' });
                  } else {
                    setStatusMsg({ type: 'err', text: 'Status email masih belum terverifikasi.' });
                  }
                })();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#B45309] font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Muat Ulang Status</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#15803D]/40 bg-[#15803D]/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[#15803D] dark:text-[#7CC79A] font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Akun Terverifikasi · {localProjectCount} partitur tersimpan luring di perangkat
            </span>
          </div>
          <span className="text-[11px] text-[#526075] dark:text-[#AEA598]">
            Autentikasi saja · Nol kuota basis data server
          </span>
        </div>
      )}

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
            {statusMsg.type === 'err' ? 'Petunjuk Pengaturan Google Drive' : 'Status Tersimpan'}
          </div>
          <p className="leading-relaxed">{statusMsg.text}</p>
        </div>
      )}

      {/* Penyimpanan Mandiri Google Drive */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
            <span>Folder Google Drive &ldquo;{driveSetup?.folderName || DRIVE_FOLDER_NAME}&rdquo;</span>
          </h2>
          <span
            className={`text-[11px] font-semibold ${
              driveConnected
                ? 'text-[#15803D] dark:text-[#7CC79A]'
                : 'text-[#B45309] dark:text-[#F0C070]'
            }`}
          >
            {driveConnected ? 'Terhubung (Tanpa API Key)' : 'Belum Terhubung di Sesi Ini'}
          </span>
        </div>
        <p className="text-[#526075] dark:text-[#AEA598]">
          Cukup hubungkan dengan akun Google Anda tanpa API Key. Partitur bekerja penuh secara luring di perangkat dan dicadangkan mandiri ke folder{' '}
          <strong>{driveSetup?.folderName || DRIVE_FOLDER_NAME}</strong> di Google Drive pribadi Anda.
          {dirtyCount > 0 ? ` (${dirtyCount} perubahan lokal menunggu sinkronisasi ke Drive.)` : ''}
        </p>

        {onUpdateDriveFolder && (
          <div className="rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] p-3.5 space-y-2">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold">
              <Link2 className="w-3.5 h-3.5" />
              <span>Tautan Folder Google Drive (Opsional)</span>
            </label>
            <p className="text-[11px] text-[#526075] dark:text-[#AEA598]">
              Buka folder tujuan di Google Drive, salin tautan alamatnya (<code>https://drive.google.com/drive/folders/...</code>), lalu tempelkan di bawah ini.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={folderLinkInput}
                onChange={(e) => setFolderLinkInput(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/..."
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] text-xs"
              />
              <button
                type="button"
                disabled={busy || !isOnline}
                onClick={() => {
                  void (async () => {
                    setBusy(true);
                    setStatusMsg(null);
                    try {
                      const raw = folderLinkInput.trim();
                      const parsed = raw ? parseGoogleDriveFolderInput(raw) : null;
                      if (raw && !parsed) {
                        setStatusMsg({
                          type: 'err',
                          text: 'Format tautan folder Google Drive belum sesuai. Pastikan tautan diawali https://drive.google.com/drive/folders/...',
                        });
                        return;
                      }
                      const tok = getCachedDriveAccessToken() ?? (await connectGoogleDrive(user));
                      if (!tok) {
                        setStatusMsg({
                          type: 'err',
                          text: 'Izin Google Drive diperlukan untuk menautkan folder.',
                        });
                        return;
                      }
                      if (parsed) {
                        const verified = await verifyDriveFolderAccess(tok, parsed.folderId);
                        onUpdateDriveFolder({
                          folderId: verified.folderId,
                          folderName: verified.folderName,
                          folderUrl: verified.webViewLink,
                        });
                        await onDriveConnected?.(tok);
                        setStatusMsg({
                          type: 'ok',
                          text: `Folder tujuan diperbarui ke "${verified.folderName}".`,
                        });
                      } else {
                        const def = await ensureLarasEtamFolder(tok);
                        onUpdateDriveFolder({
                          folderId: def.folderId,
                          folderName: def.folderName || DRIVE_FOLDER_NAME,
                          folderUrl: def.webViewLink,
                        });
                        setFolderLinkInput(def.webViewLink || '');
                        await onDriveConnected?.(tok);
                        setStatusMsg({
                          type: 'ok',
                          text: `Menggunakan folder bawaan "${def.folderName || DRIVE_FOLDER_NAME}".`,
                        });
                      }
                    } catch (err) {
                      setStatusMsg({
                        type: 'err',
                        text: formatFirebaseAuthError(err, 'Gagal menautkan folder Drive.'),
                      });
                    } finally {
                      setBusy(false);
                    }
                  })();
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold disabled:opacity-45 shrink-0"
              >
                {folderLinkInput.trim() ? 'Terapkan Folder' : 'Pakai Folder Bawaan'}
              </button>
            </div>
          </div>
        )}

        {onUpdateDriveSyncMode && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <label
              className={`cursor-pointer rounded-xl border p-3 space-y-0.5 ${
                syncMode === 'auto'
                  ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                  : 'border-[#E2E6EE] dark:border-[#322D27]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <input
                  type="radio"
                  name="accountDriveMode"
                  checked={syncMode === 'auto'}
                  onChange={() => onUpdateDriveSyncMode('auto')}
                  className="accent-[#18181B] dark:accent-[#E2A875]"
                />
                <span>Sinkronisasi Otomatis</span>
              </div>
              <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                Cadangkan otomatis saat terhubung ke Drive &amp; internet.
              </p>
            </label>
            <label
              className={`cursor-pointer rounded-xl border p-3 space-y-0.5 ${
                syncMode === 'manual'
                  ? 'border-[#18181B] dark:border-[#E2A875] bg-[#18181B]/5 dark:bg-[#E2A875]/10'
                  : 'border-[#E2E6EE] dark:border-[#322D27]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                <input
                  type="radio"
                  name="accountDriveMode"
                  checked={syncMode === 'manual'}
                  onChange={() => onUpdateDriveSyncMode('manual')}
                  className="accent-[#18181B] dark:accent-[#E2A875]"
                />
                <span>Sinkronisasi Manual</span>
              </div>
              <p className="text-[11px] text-[#526075] dark:text-[#AEA598] pl-5">
                Simpan lokal saja hingga Anda menekan tombol Sinkron Drive.
              </p>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || !isOnline}
            onClick={() => {
              void (async () => {
                setBusy(true);
                setStatusMsg(null);
                try {
                  const tok = await connectGoogleDrive(user);
                  await onDriveConnected?.(tok);
                  setStatusMsg({
                    type: 'ok',
                    text: `Google Drive terhubung ke folder "${DRIVE_FOLDER_NAME}".`,
                  });
                } catch (err) {
                  setStatusMsg({
                    type: 'err',
                    text: formatFirebaseAuthError(err, 'Gagal menghubungkan Google Drive.'),
                  });
                } finally {
                  setBusy(false);
                }
              })();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold disabled:opacity-45"
          >
            <HardDrive className="w-4 h-4" />
            <span>{driveConnected ? 'Segarkan Izin Drive' : 'Hubungkan Google Drive'}</span>
          </button>
          {onSyncNow && (
            <button
              type="button"
              disabled={busy || !isOnline}
              onClick={() => void onSyncNow()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] font-semibold disabled:opacity-45"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sinkronkan Sekarang</span>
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

      {/* Portabilitas Data UU PDP */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-3">
        <h2 className="font-semibold text-sm">Ekspor Seluruh Data Lokal (UU PDP)</h2>
        <p className="text-[#526075] dark:text-[#AEA598]">
          Unduh salinan JSON seluruh partitur, pengaturan, font, dan profil perangkat embat yang tersimpan di perangkat Anda.
        </p>
        <button
          type="button"
          onClick={() => void handleExportLocalArchive()}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Arsip Lengkap (.json)</span>
        </button>
      </section>

      {/* Ubah Kata Sandi (khusus akun email/password) */}
      {user && usesPassword && (
        <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-3">
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <KeyRound className="w-4 h-4" />
            <span>Ubah Kata Sandi</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="password"
              value={currPass}
              onChange={(e) => setCurrPass(e.target.value)}
              placeholder="Kata sandi saat ini"
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Kata sandi baru (min. 8 karakter)"
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              void (async () => {
                try {
                  await changeUserPassword(user, currPass, newPass);
                  setCurrPass('');
                  setNewPass('');
                  setStatusMsg({ type: 'ok', text: 'Kata sandi berhasil diperbarui.' });
                } catch (err) {
                  setStatusMsg({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Gagal mengubah kata sandi.',
                  });
                }
              })();
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold"
          >
            Simpan Kata Sandi Baru
          </button>
        </section>
      )}

      {/* Hapus Akun Permanen */}
      <section className="rounded-2xl border border-[#DC2626]/40 bg-white dark:bg-[#1A1815] p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm text-[#DC2626] dark:text-[#F08A80]">
          <AlertTriangle className="w-4 h-4" />
          <span>Hapus Akun &amp; Bersihkan Data Lokal</span>
        </div>
        <p className="text-[#526075] dark:text-[#AEA598]">
          Tindakan ini menghapus akun autentikasi Anda dan membersihkan data lokal di peramban ini (cadangan di Google Drive pribadi Anda tetap utuh kecuali Anda menghapusnya sendiri). Ketik{' '}
          <strong>HAPUS</strong> untuk mengonfirmasi.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={deleteWord}
            onChange={(e) => setDeleteWord(e.target.value)}
            placeholder='Ketik "HAPUS"'
            className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
          />
          {usesPassword && (
            <input
              type="password"
              value={deletePass}
              onChange={(e) => setDeletePass(e.target.value)}
              placeholder="Kata sandi akun"
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]"
            />
          )}
          <button
            type="button"
            disabled={deleteWord.trim() !== 'HAPUS' || busy}
            onClick={() => {
              void (async () => {
                setBusy(true);
                try {
                  if (user) {
                    await reauthenticateCurrentUser(user, deletePass || undefined);
                    clearDriveUserSetup(user.uid);
                    await user.delete();
                  } else {
                    await logoutUser();
                  }
                  clearGuestProjects();
                  clearVerifiedSessionCache();
                  onAccountDeleted();
                } catch (err) {
                  setStatusMsg({
                    type: 'err',
                    text: formatFirebaseAuthError(err, 'Gagal menghapus akun.'),
                  });
                } finally {
                  setBusy(false);
                }
              })();
            }}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#DC2626] text-white font-semibold disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Akun</span>
          </button>
        </div>
      </section>
    </main>
  );
}
