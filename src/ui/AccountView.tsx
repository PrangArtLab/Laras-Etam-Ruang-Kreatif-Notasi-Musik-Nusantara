import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Download,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  changeUserPassword,
  logoutUser,
  reauthenticateCurrentUser,
  refreshAuthUser,
  registerWithEmail,
  resendVerificationEmail,
  sendResetPassword,
  signInWithEmail,
  signInWithGoogle,
} from '../account/authService';
import {
  deleteAccountAndAllData,
  exportAllUserCloudData,
} from '../account/cloudStore';

interface AccountViewProps {
  user: User | null;
  guestProjectCount: number;
  cloudProjectCount: number;
  onSyncUserProfile: (u: User) => Promise<void>;
  onImportGuestProjectsToCloud: () => Promise<void>;
  onAccountDeleted: () => void;
}

export function AccountView({
  user,
  guestProjectCount,
  cloudProjectCount,
  onSyncUserProfile,
  onImportGuestProjectsToCloud,
  onAccountDeleted,
}: AccountViewProps) {
  const [authTab, setAuthTab] = useState<'masuk' | 'daftar' | 'reset'>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [deleteWord, setDeleteWord] = useState('');
  const [deletePass, setDeletePass] = useState('');

  const usesPassword = Boolean(user?.providerData.some((p) => p.providerId === 'password'));

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const u = await signInWithGoogle();
      await onSyncUserProfile(u);
      setStatusMsg({ type: 'ok', text: 'Berhasil masuk dengan akun Google.' });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal masuk dengan Google.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      if (authTab === 'masuk') {
        const u = await signInWithEmail(email, password);
        await onSyncUserProfile(u);
        setStatusMsg({ type: 'ok', text: 'Berhasil masuk ke akun Anda.' });
      } else if (authTab === 'daftar') {
        await registerWithEmail(email, password, displayName);
        setStatusMsg({
          type: 'ok',
          text: 'Akun dibuat. Silakan periksa kotak masuk email Anda untuk tautan verifikasi.',
        });
      } else {
        await sendResetPassword(email);
        setStatusMsg({
          type: 'ok',
          text: 'Tautan atur ulang kata sandi telah dikirim ke email Anda.',
        });
      }
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Operasi autentikasi gagal.',
      });
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <main className="flex-1 overflow-y-auto px-4 py-10 flex items-start justify-center">
        <div className="w-full max-w-[380px] rounded-2xl border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] p-6 shadow-sm space-y-5">
          <div className="text-center space-y-1">
            <h1 className="font-display text-2xl font-bold">Akun Laras Etam</h1>
            <p className="text-xs text-[#6B6257] dark:text-[#B5AB9C]">
              Masuk untuk mencadangkan partitur, motif, dan perangkat embat ke cloud.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGoogleSignIn()}
            className="w-full py-2.5 px-4 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] font-semibold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Cloud className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
            <span>Masuk dengan Google</span>
          </button>

          <div className="flex items-center gap-2 text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
            <div className="flex-1 h-px bg-[#DDD5C8] dark:bg-[#3A342C]" />
            <span>atau gunakan email</span>
            <div className="flex-1 h-px bg-[#DDD5C8] dark:bg-[#3A342C]" />
          </div>

          <div className="flex rounded-lg bg-[#F0EBE2] dark:bg-[#27221C] p-1 text-xs">
            {(
              [
                ['masuk', 'Masuk'],
                ['daftar', 'Daftar'],
                ['reset', 'Lupa Sandi'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setAuthTab(id);
                  setStatusMsg(null);
                }}
                className={`flex-1 py-1.5 rounded-md font-medium ${
                  authTab === id ? 'bg-white dark:bg-[#1E1A16] shadow-sm font-semibold' : ''
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-3 text-xs">
            {authTab === 'daftar' && (
              <label className="block space-y-1">
                <span>Nama Tampilan</span>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                />
              </label>
            )}
            <label className="block space-y-1">
              <span>Alamat Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.id"
                className="w-full px-3 py-2 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
              />
            </label>
            {authTab !== 'reset' && (
              <label className="block space-y-1">
                <span>Kata Sandi</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] bg-[#F7F4EE] dark:bg-[#27221C]"
                />
              </label>
            )}
            {statusMsg && (
              <div
                className={`rounded-lg px-3 py-2 text-[11px] ${
                  statusMsg.type === 'err'
                    ? 'bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]'
                    : 'bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#7CC79A]'
                }`}
              >
                {statusMsg.text}
              </div>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-lg bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {busy
                ? 'Memproses...'
                : authTab === 'masuk'
                ? 'Masuk'
                : authTab === 'daftar'
                ? 'Buat Akun Baru'
                : 'Kirim Tautan Atur Ulang'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-3xl w-full mx-auto space-y-6 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#181512] dark:text-[#F3EFE8]">
            Profil &amp; Akun Cloud
          </h1>
          <p className="text-[#5F584F] dark:text-[#AEA598]">
            {user.displayName || 'Pengguna Laras Etam'} · {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void logoutUser()}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] hover:border-[#A3271B] text-[#A3271B] dark:text-[#F08A80] font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>

      {/* Status Verifikasi Email */}
      {!user.emailVerified ? (
        <div className="rounded-xl border border-[#8A5A00]/50 bg-[#8A5A00]/10 p-4 space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-[#8A5A00] dark:text-[#F0C070]">
            <Mail className="w-4 h-4" />
            <span>Email Belum Diverifikasi</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Sesuai aturan keamanan Laras Etam, penulisan ke cloud Firestore aktif setelah alamat email
            Anda diverifikasi.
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
              className="px-3 py-1.5 rounded-lg bg-[#8A5A00] text-white font-semibold"
            >
              Kirim Ulang Verifikasi
            </button>
            <button
              type="button"
              onClick={() => {
                void (async () => {
                  const refreshed = await refreshAuthUser(user);
                  if (refreshed.emailVerified) {
                    await onSyncUserProfile(refreshed);
                    setStatusMsg({ type: 'ok', text: 'Email terverifikasi! Sinkronisasi aktif.' });
                  } else {
                    setStatusMsg({ type: 'err', text: 'Status email masih belum terverifikasi.' });
                  }
                })();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#8A5A00] font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Muat Ulang Status</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#2F6F4A]/40 bg-[#2F6F4A]/10 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#2F6F4A] dark:text-[#7CC79A] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Akun Terverifikasi — {cloudProjectCount} partitur tersinkron di Cloud</span>
          </div>
          {guestProjectCount > 0 && (
            <button
              type="button"
              onClick={() => void onImportGuestProjectsToCloud()}
              className="px-3 py-1.5 rounded-lg bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold shrink-0"
            >
              Impor {guestProjectCount} Proyek Tamu ke Cloud
            </button>
          )}
        </div>
      )}

      {statusMsg && (
        <div
          className={`rounded-lg px-3 py-2 ${
            statusMsg.type === 'err'
              ? 'bg-[#A3271B]/10 text-[#A3271B] dark:text-[#F08A80]'
              : 'bg-[#2F6F4A]/10 text-[#2F6F4A] dark:text-[#7CC79A]'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Portabilitas Data UU PDP */}
      <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-3">
        <h2 className="font-semibold text-sm">Ekspor Seluruh Data Akun (UU PDP)</h2>
        <p className="text-[#5F584F] dark:text-[#AEA598]">
          Unduh salinan JSON seluruh partitur cloud, pengaturan, dan profil perangkat embat Anda.
        </p>
        <button
          type="button"
          onClick={() => {
            void (async () => {
              try {
                const dump = await exportAllUserCloudData(user);
                const blob = new Blob([JSON.stringify(dump, null, 2)], {
                  type: 'application/json',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `laras-etam-akun-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setStatusMsg({ type: 'ok', text: 'Ekspor seluruh data akun berhasil diunduh.' });
              } catch (err) {
                setStatusMsg({
                  type: 'err',
                  text: err instanceof Error ? err.message : 'Gagal mengekspor data akun.',
                });
              }
            })();
          }}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] font-semibold"
        >
          <Download className="w-4 h-4" />
          <span>Unduh Arsip Akun (.json)</span>
        </button>
      </section>

      {/* Ubah Kata Sandi (khusus akun email/password) */}
      {usesPassword && (
        <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-3">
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
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D]"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Kata sandi baru (min. 8 karakter)"
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D]"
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
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold"
          >
            Simpan Kata Sandi Baru
          </button>
        </section>
      )}

      {/* Hapus Akun Permanen */}
      <section className="rounded-2xl border border-[#A3271B]/40 bg-white dark:bg-[#1A1815] p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm text-[#A3271B] dark:text-[#F08A80]">
          <AlertTriangle className="w-4 h-4" />
          <span>Hapus Akun &amp; Semua Data Permanen</span>
        </div>
        <p className="text-[#5F584F] dark:text-[#AEA598]">
          Tindakan ini menghapus permanen seluruh partitur cloud dan profil akun Anda. Ketik{' '}
          <strong>HAPUS</strong> untuk mengonfirmasi.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={deleteWord}
            onChange={(e) => setDeleteWord(e.target.value)}
            placeholder='Ketik "HAPUS"'
            className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D]"
          />
          {usesPassword && (
            <input
              type="password"
              value={deletePass}
              onChange={(e) => setDeletePass(e.target.value)}
              placeholder="Kata sandi akun"
              className="min-h-[42px] px-3 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D]"
            />
          )}
          <button
            type="button"
            disabled={deleteWord.trim() !== 'HAPUS' || busy}
            onClick={() => {
              void (async () => {
                setBusy(true);
                try {
                  await reauthenticateCurrentUser(user, deletePass || undefined);
                  await deleteAccountAndAllData(user);
                  onAccountDeleted();
                } catch (err) {
                  setStatusMsg({
                    type: 'err',
                    text: err instanceof Error ? err.message : 'Gagal menghapus akun.',
                  });
                } finally {
                  setBusy(false);
                }
              })();
            }}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#A3271B] text-white font-semibold disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
            <span>Hapus Permanen</span>
          </button>
        </div>
      </section>
    </main>
  );
}
