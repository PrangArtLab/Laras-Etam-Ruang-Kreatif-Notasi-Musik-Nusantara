import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Info,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  completeGoogleRedirectSignIn,
  formatFirebaseAuthError,
  getCurrentHostname,
  getFirebaseAuthorizedDomainsUrl,
  isPopupBlockedError,
  isUnauthorizedDomainError,
  registerWithEmail,
  sendResetPassword,
  signInWithEmail,
  signInWithGoogle,
  signInWithGoogleRedirect,
} from '../account/authService';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { PWAInstallButton } from './PWAInstallAndOffline';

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
  const [authErrorKind, setAuthErrorKind] = useState<'unauthorized-domain' | 'popup-blocked' | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);

  const activeHost = getCurrentHostname();
  const authorizedDomainsUrl = getFirebaseAuthorizedDomainsUrl();

  useEffect(() => {
    let cancelled = false;
    void completeGoogleRedirectSignIn()
      .then(async (u) => {
        if (!cancelled && u) {
          await onAuthenticated(u);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setAuthErrorKind(
          isUnauthorizedDomainError(err)
            ? 'unauthorized-domain'
            : isPopupBlockedError(err)
            ? 'popup-blocked'
            : null
        );
        setStatusMsg({
          type: 'err',
          text: formatFirebaseAuthError(err, 'Gagal masuk dengan Google.'),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [onAuthenticated]);

  const classifyError = (err: unknown) => {
    if (isUnauthorizedDomainError(err)) {
      setAuthErrorKind('unauthorized-domain');
    } else if (isPopupBlockedError(err)) {
      setAuthErrorKind('popup-blocked');
    } else {
      setAuthErrorKind(null);
    }
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    setAuthErrorKind(null);
    try {
      const u = await signInWithGoogle();
      await onAuthenticated(u);
    } catch (err) {
      classifyError(err);
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal masuk dengan Google.'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleRedirectSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      classifyError(err);
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal mengarahkan login Google.'),
      });
      setBusy(false);
    }
  };

  const handleCopyHostname = async () => {
    if (!activeHost) return;
    try {
      await navigator.clipboard.writeText(activeHost);
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak diizinkan
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    setAuthErrorKind(null);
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
      classifyError(err);
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Operasi autentikasi gagal.'),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F5F7FA] dark:bg-[#11100E] text-[#0F172A] dark:text-[#F3EFE8] pt-safe pb-safe px-safe">
      {/* Header Atas Minimal */}
      <header className="h-14 px-4 sm:px-6 border-b border-[#E2E6EE] dark:border-[#322D27] bg-white/90 dark:bg-[#1A1815]/90 backdrop-blur flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
            alt="Logo Laras Etam"
            className="h-9 w-auto object-contain shrink-0 drop-shadow-[0_1px_4px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-base tracking-wide text-[#18181B] dark:text-[#E2A875]">
              Laras Etam
            </span>
            <span className="text-[11px] text-[#526075] dark:text-[#AEA598]">
              Ruang Kreatif Notasi Musik Nusantara
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAbout}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] text-xs font-medium transition-colors whitespace-nowrap"
          >
            <Info className="w-4 h-4" />
            <span>Tentang</span>
          </button>
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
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
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E2A875] tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4" />
              <span>Akses Studio Terautentikasi</span>
            </div>

            <div className="flex justify-center lg:justify-start">
              <img
                src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
                alt="Logo Laras Etam"
                className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_4px_12px_rgba(24,21,18,0.12)] dark:drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3EFE8]">
                Laras Etam — Ruang Kreatif Notasi Musik Nusantara
              </h1>
              <p className="text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed max-w-xl mx-auto lg:mx-0">
                Susun, dengarkan, dan ekspor partitur notasi angka secara rapi dari Windows, Mac,
                tablet, hingga ponsel Anda.
              </p>
            </div>

            {/* Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives */}
            <div className="pt-2 flex flex-col items-center lg:items-start gap-2.5">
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
              <div className="text-xs text-[#526075] dark:text-[#AEA598] leading-snug text-center lg:text-left">
                <div className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
                  Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives
                </div>
                <div>Ruang kreasi, pemutaran audio, dan pengarsipan partitur digital</div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Kartu Masuk Wajib */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-[0_1px_3px_rgba(15,23,42,0.05),0_10px_30px_rgba(15,23,42,0.04)] dark:shadow-none p-5 sm:p-7 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
                  {authTab === 'masuk'
                    ? 'Masuk ke Studio'
                    : authTab === 'daftar'
                    ? 'Buat Akun Baru'
                    : 'Atur Ulang Sandi'}
                </h2>
                <p className="text-xs text-[#526075] dark:text-[#AEA598]">
                  Masuk sekali untuk mengaktifkan penyimpanan otomatis ke folder Google Drive{' '}
                  <strong>Laras Etam</strong>; setelah masuk, aplikasi tetap berjalan penuh secara luring.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] hover:border-[#18181B] dark:hover:border-[#E2A875] font-semibold text-xs flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>Masuk dengan Akun Google</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-[#526075] dark:text-[#AEA598]">
                <div className="flex-1 h-px bg-[#E2E6EE] dark:bg-[#322D27]" />
                <span>atau gunakan email</span>
                <div className="flex-1 h-px bg-[#E2E6EE] dark:bg-[#322D27]" />
              </div>

              <div className="grid grid-cols-3 rounded-xl bg-[#EEF1F6] dark:bg-[#25211D] p-1 text-xs">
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
                        ? 'bg-white dark:bg-[#1A1815] text-[#0F172A] dark:text-[#F3EFE8] font-semibold border border-[#E2E6EE] dark:border-[#322D27]'
                        : 'text-[#526075] dark:text-[#AEA598]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => void handleEmailAuth(e)} className="space-y-3.5 text-xs">
                {authTab === 'daftar' && (
                  <label className="block space-y-1.5">
                    <span className="font-medium text-[#0F172A] dark:text-[#F3EFE8]">
                      Nama Tampilan
                    </span>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] focus:outline-none focus:border-[#18181B] dark:focus:border-[#E2A875]"
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="font-medium text-[#0F172A] dark:text-[#F3EFE8]">
                    Alamat Email
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@contoh.id"
                    autoComplete="email"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] focus:outline-none focus:border-[#18181B] dark:focus:border-[#E2A875]"
                  />
                </label>

                {authTab !== 'reset' && (
                  <label className="block space-y-1.5">
                    <span className="font-medium text-[#0F172A] dark:text-[#F3EFE8]">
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
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] focus:outline-none focus:border-[#18181B] dark:focus:border-[#E2A875]"
                    />
                  </label>
                )}

                {statusMsg && (
                  <div
                    role="status"
                    className={`rounded-xl px-3.5 py-2.5 text-xs leading-snug border space-y-2 ${
                      statusMsg.type === 'err'
                        ? 'bg-[#DC2626]/10 border-[#DC2626]/30 text-[#DC2626] dark:text-[#F08A80]'
                        : 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D] dark:text-[#7CC79A]'
                    }`}
                  >
                    <p>{statusMsg.text}</p>

                    {authErrorKind === 'unauthorized-domain' && activeHost && (
                      <div className="pt-2 border-t border-[#DC2626]/20 space-y-2 text-[11px] text-[#0F172A] dark:text-[#F3EFE8]">
                        <div className="flex items-center justify-between gap-2 bg-white/80 dark:bg-[#1A1815]/80 rounded-lg px-2.5 py-1.5 border border-[#E2E6EE] dark:border-[#322D27]">
                          <code className="font-mono-tabular truncate select-all">{activeHost}</code>
                          <button
                            type="button"
                            onClick={() => void handleCopyHostname()}
                            className="inline-flex items-center gap-1 min-h-[30px] px-2 rounded border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-medium shrink-0"
                          >
                            {copiedDomain ? (
                              <>
                                <Check className="w-3 h-3 text-[#15803D] dark:text-[#7CC79A]" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Salin Domain</span>
                              </>
                            )}
                          </button>
                        </div>
                        <a
                          href={authorizedDomainsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                        >
                          <span>Buka Authorized Domains Firebase Console</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                    )}

                    {authErrorKind === 'popup-blocked' && (
                      <div className="pt-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleGoogleRedirectSignIn()}
                          className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-xs hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          Masuk Tanpa Popup (Redirect)
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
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

              <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] flex items-center justify-center">
                <PWAInstallButton />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Kredit Sistem */}
      <footer className="border-t border-[#E2E6EE] dark:border-[#322D27] bg-white/80 dark:bg-[#1A1815]/80 px-4 py-3 text-[11px] text-[#526075] dark:text-[#AEA598] text-center">
        {KRIDHAMARDAWA_CREDIT} · Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives
      </footer>
    </div>
  );
}
