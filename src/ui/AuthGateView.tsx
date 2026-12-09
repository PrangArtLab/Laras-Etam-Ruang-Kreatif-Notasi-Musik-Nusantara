import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, Cloud, Info, Moon, ShieldCheck, Sun } from 'lucide-react';
import {
  registerWithEmail,
  sendResetPassword,
  signInWithEmail,
  signInWithGoogle,
} from '../account/authService';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

interface AuthGateViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthenticated: (user: User) => Promise<void>;
  onOpenAbout: () => void;
}

export function AuthGateView({
  darkMode,
  onToggleDarkMode,
  onAuthenticated,
  onOpenAbout,
}: AuthGateViewProps) {
  const [authTab, setAuthTab] = useState<'masuk' | 'daftar' | 'reset'>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      const u = await signInWithGoogle();
      await onAuthenticated(u);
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
        await onAuthenticated(u);
      } else if (authTab === 'daftar') {
        const u = await registerWithEmail(email, password, displayName);
        setStatusMsg({
          type: 'ok',
          text: 'Akun dibuat dan email verifikasi dikirim. Mengarahkan ke Beranda...',
        });
        await onAuthenticated(u);
      } else {
        await sendResetPassword(email);
        setStatusMsg({
          type: 'ok',
          text: 'Tautan atur ulang kata sandi telah dikirim ke alamat email Anda.',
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

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F8F6F2] dark:bg-[#11100E] text-[#181512] dark:text-[#F3EFE8] pt-safe pb-safe px-safe">
      {/* Header Atas Minimal */}
      <header className="h-14 px-4 sm:px-6 border-b border-[#E2DDD4] dark:border-[#322D27] bg-white/90 dark:bg-[#1A1815]/90 backdrop-blur flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="Logo Laras Etam"
            className="w-8 h-8 rounded-lg object-contain shrink-0"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-base tracking-wide text-[#7A4A2B] dark:text-[#E2A875]">
              Laras Etam
            </span>
            <span className="text-[11px] text-[#5F584F] dark:text-[#AEA598]">
              Notasi Kepatihan Nusantara
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Info className="w-4 h-4" />
            <span>Tentang</span>
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Konten Gerbang Login */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Kolom Kiri: Identitas Studio & PrangArt Lab */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7A4A2B] dark:text-[#E2A875] tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4" />
              <span>Akses Studio Terautentikasi</span>
            </div>

            <div className="flex justify-center lg:justify-start">
              <div className="bg-white px-4 py-2.5 rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] inline-flex items-center justify-center shadow-xs">
                <img
                  src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
                  alt="Logo Laras Etam"
                  className="h-20 sm:h-24 w-auto object-contain"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#181512] dark:text-[#F3EFE8]">
                Laras Etam — Ruang Kreatif Notasi Musik Nusantara
              </h1>
              <p className="text-sm text-[#5F584F] dark:text-[#AEA598] leading-relaxed max-w-xl mx-auto lg:mx-0">
                Susun, putar dengan laras Sléndro/Pélog terkalibrasi, dan cetak partitur Notasi
                Kepatihan Kridhamardawa dari Windows, Mac, tablet, hingga ponsel Anda.
              </p>
            </div>

            {/* Powered by PrangArt Lab */}
            <div className="pt-2 flex flex-col sm:flex-row items-center lg:items-center justify-center lg:justify-start gap-3">
              <div className="bg-[#F8F6F2] px-3.5 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] inline-flex items-center justify-center shadow-xs">
                <img
                  src={`${import.meta.env.BASE_URL}images/prangart-lab-logo.png`}
                  alt="Logo PrangArt Lab"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <div className="text-xs text-[#5F584F] dark:text-[#AEA598] leading-snug text-center sm:text-left">
                <div className="font-semibold text-[#181512] dark:text-[#F3EFE8]">
                  Powered by PrangArt Lab
                </div>
                <div>Sistem notasi mengacu Font Kridhamardawa</div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Kartu Masuk Wajib */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#181512] dark:text-[#F3EFE8]">
                  {authTab === 'masuk'
                    ? 'Masuk ke Studio'
                    : authTab === 'daftar'
                    ? 'Buat Akun Baru'
                    : 'Atur Ulang Sandi'}
                </h2>
                <p className="text-xs text-[#5F584F] dark:text-[#AEA598]">
                  Silakan masuk terlebih dahulu untuk membuka Beranda dan mulai berkarya.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D] hover:border-[#7A4A2B] dark:hover:border-[#E2A875] font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Cloud className="w-4 h-4 text-[#7A4A2B] dark:text-[#E2A875]" />
                <span>Masuk dengan Akun Google</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[#5F584F] dark:text-[#AEA598]">
                <div className="flex-1 h-px bg-[#E2DDD4] dark:bg-[#322D27]" />
                <span>atau gunakan email</span>
                <div className="flex-1 h-px bg-[#E2DDD4] dark:bg-[#322D27]" />
              </div>

              <div className="grid grid-cols-3 rounded-xl bg-[#EFECE6] dark:bg-[#25211D] p-1 text-xs">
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
                    className={`min-h-[38px] rounded-lg font-medium transition-colors ${
                      authTab === id
                        ? 'bg-white dark:bg-[#1A1815] text-[#181512] dark:text-[#F3EFE8] font-semibold border border-[#E2DDD4] dark:border-[#322D27]'
                        : 'text-[#5F584F] dark:text-[#AEA598]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-3.5 text-xs">
                {authTab === 'daftar' && (
                  <label className="block space-y-1.5">
                    <span className="font-medium text-[#181512] dark:text-[#F3EFE8]">
                      Nama Tampilan
                    </span>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D] focus:outline-none focus:border-[#7A4A2B] dark:focus:border-[#E2A875]"
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="font-medium text-[#181512] dark:text-[#F3EFE8]">
                    Alamat Email
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.id"
                    autoComplete="email"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D] focus:outline-none focus:border-[#7A4A2B] dark:focus:border-[#E2A875]"
                  />
                </label>

                {authTab !== 'reset' && (
                  <label className="block space-y-1.5">
                    <span className="font-medium text-[#181512] dark:text-[#F3EFE8]">
                      Kata Sandi
                    </span>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimal 8 karakter"
                      autoComplete={authTab === 'daftar' ? 'new-password' : 'current-password'}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] bg-[#F8F6F2] dark:bg-[#25211D] focus:outline-none focus:border-[#7A4A2B] dark:focus:border-[#E2A875]"
                    />
                  </label>
                )}

                {statusMsg && (
                  <div
                    role="status"
                    className={`rounded-xl px-3.5 py-2.5 text-xs leading-snug border ${
                      statusMsg.type === 'err'
                        ? 'bg-[#A3271B]/10 border-[#A3271B]/30 text-[#A3271B] dark:text-[#F08A80]'
                        : 'bg-[#2F6F4A]/10 border-[#2F6F4A]/30 text-[#2F6F4A] dark:text-[#7CC79A]'
                    }`}
                  >
                    {statusMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  <span>
                    {busy
                      ? 'Memproses...'
                      : authTab === 'masuk'
                      ? 'Masuk ke Beranda'
                      : authTab === 'daftar'
                      ? 'Daftar & Masuk'
                      : 'Kirim Tautan Atur Ulang'}
                  </span>
                  {!busy && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Kredit Sistem */}
      <footer className="border-t border-[#E2DDD4] dark:border-[#322D27] bg-white/80 dark:bg-[#1A1815]/80 px-4 py-3 text-[11px] text-[#5F584F] dark:text-[#AEA598] text-center">
        {KRIDHAMARDAWA_CREDIT} · Powered by PrangArt Lab
      </footer>
    </div>
  );
}
