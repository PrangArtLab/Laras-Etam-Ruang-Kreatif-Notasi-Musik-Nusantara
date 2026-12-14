import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Check, Copy, ExternalLink, Info, Moon, RefreshCw, ShieldCheck, Sun } from 'lucide-react';
import {
  CachedVerifiedSession,
  completeGoogleRedirectSignIn,
  formatFirebaseAuthError,
  getCurrentHostname,
  getFirebaseAuthorizedDomainsUrl,
  getFirebaseProjectId,
  getGoogleOAuthAudienceUrl,
  isPopupBlockedError,
  isUnauthorizedDomainError,
  preloadGoogleIdentityServices,
  signInWithGoogle,
  signInWithGoogleBasic,
  signInWithGoogleRedirect,
} from '../account/authService';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';
import { PWAInstallButton } from './PWAInstallAndOffline';

interface AuthGateViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onAuthenticated: (result: {
    user: User | null;
    session: CachedVerifiedSession | null;
  }) => Promise<void>;
  onOpenAbout: () => void;
}

export function AuthGateView({
  darkMode,
  onToggleDarkMode,
  onAuthenticated,
  onOpenAbout,
}: AuthGateViewProps) {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const [unauthorizedHost, setUnauthorizedHost] = useState<string | null>(null);
  const [copiedHost, setCopiedHost] = useState(false);
  const [showAuthHelp, setShowAuthHelp] = useState(false);

  useEffect(() => {
    void preloadGoogleIdentityServices().catch(() => {
      // Abaikan jika offline saat membuka halaman masuk
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    void completeGoogleRedirectSignIn()
      .then(async (u) => {
        if (!cancelled && u) {
          await onAuthenticated({ user: u, session: null });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        const isDomainErr = isUnauthorizedDomainError(err);
        setUnauthorizedHost(isDomainErr ? getCurrentHostname() : null);
        setPopupBlocked(isPopupBlockedError(err));
        if (!isDomainErr) setShowAuthHelp(true);
        setStatusMsg({
          type: 'err',
          text: formatFirebaseAuthError(err, 'Gagal masuk dengan Google.'),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [onAuthenticated]);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    setPopupBlocked(false);
    setUnauthorizedHost(null);
    try {
      const outcome = await signInWithGoogle();
      await onAuthenticated(outcome);
    } catch (err) {
      const isDomainErr = isUnauthorizedDomainError(err);
      setUnauthorizedHost(isDomainErr ? getCurrentHostname() : null);
      setPopupBlocked(isPopupBlockedError(err));
      if (!isDomainErr) setShowAuthHelp(true);
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal masuk dengan Google. Silakan coba lagi.'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleBasicSignIn = async () => {
    setBusy(true);
    setStatusMsg(null);
    setPopupBlocked(false);
    setUnauthorizedHost(null);
    try {
      const outcome = await signInWithGoogleBasic();
      await onAuthenticated(outcome);
    } catch (err) {
      const isDomainErr = isUnauthorizedDomainError(err);
      setUnauthorizedHost(isDomainErr ? getCurrentHostname() : null);
      setPopupBlocked(isPopupBlockedError(err));
      if (!isDomainErr) setShowAuthHelp(true);
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal masuk dengan akun Google.'),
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
      setStatusMsg({
        type: 'err',
        text: formatFirebaseAuthError(err, 'Gagal mengarahkan ke halaman masuk Google.'),
      });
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
            <span className="font-display font-bold text-base tracking-wide text-[#18181B] dark:text-[#E2A875] whitespace-nowrap">
              Laras Etam
            </span>
            <span className="text-[11px] text-[#526075] dark:text-[#AEA598] whitespace-nowrap">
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

      {/* Konten Gerbang Masuk 1-Klik */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Kolom Kiri: Identitas Studio & PrangArt Lab */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E2A875] tracking-wide">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Simpan Lokal &amp; Google Drive Pribadi</span>
            </div>

            <div className="flex justify-center lg:justify-start">
              <img
                src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
                alt="Logo Laras Etam"
                className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_4px_12px_rgba(24,21,18,0.12)] dark:drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
              />
            </div>

            <div className="space-y-2.5">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] dark:text-[#F3EFE8] text-balance">
                Laras Etam — Ruang Kreatif Notasi Musik Nusantara
              </h1>
              <p className="text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed max-w-xl mx-auto lg:mx-0">
                Susun, dengarkan, dan ekspor partitur Kepatihan maupun Not Angka dari Windows, Mac,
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

          {/* Kolom Kanan: Kartu Masuk 1-Klik dengan Google */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-[0_1px_3px_rgba(15,23,42,0.05),0_10px_30px_rgba(15,23,42,0.04)] dark:shadow-none p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
                  Masuk ke Studio
                </h2>
                <p className="text-xs sm:text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed">
                  Cukup satu klik menggunakan akun Google Anda. Folder{' '}
                  <strong className="text-[#0F172A] dark:text-[#F3EFE8]">Laras Etam</strong>{' '}
                  langsung disiapkan otomatis di Google Drive pribadi Anda tanpa perlu mengatur apa pun.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGoogleSignIn()}
                  className="w-full min-h-[48px] py-3 px-5 rounded-xl border border-[#747775]/40 bg-white hover:bg-[#F8FAFC] text-[#1F1F1F] dark:bg-[#131314] dark:hover:bg-[#1E1F20] dark:text-[#E3E3E3] dark:border-[#8E918F]/40 font-semibold text-sm flex items-center justify-center gap-3 shadow-sm transition-colors disabled:opacity-55 whitespace-nowrap"
                >
                  {busy ? (
                    <RefreshCw className="w-5 h-5 animate-spin shrink-0" />
                  ) : (
                    <svg viewBox="0 0 48 48" className="w-5 h-5 shrink-0" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                    </svg>
                  )}
                  <span>{busy ? 'Menghubungkan ke Google...' : 'Masuk dengan Google'}</span>
                </button>

                {statusMsg && (
                  <div
                    role="status"
                    className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed border space-y-2 ${
                      statusMsg.type === 'err'
                        ? 'bg-[#DC2626]/10 border-[#DC2626]/30 text-[#DC2626] dark:text-[#F08A80]'
                        : 'bg-[#15803D]/10 border-[#15803D]/30 text-[#15803D] dark:text-[#7CC79A]'
                    }`}
                  >
                    <p>{statusMsg.text}</p>
                    {popupBlocked && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleGoogleRedirectSignIn()}
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-xs hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        Lanjutkan Masuk Tanpa Popup
                      </button>
                    )}
                    {unauthorizedHost && (
                      <div className="pt-1 space-y-2 border-t border-[#DC2626]/20">
                        <div className="flex items-center gap-1.5">
                          <code className="flex-1 px-2 py-1 rounded bg-white/80 dark:bg-[#11100E] text-[#0F172A] dark:text-[#F3EFE8] font-mono-tabular text-[11px] truncate border border-[#E2E6EE] dark:border-[#322D27]">
                            {unauthorizedHost}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(unauthorizedHost).then(() => {
                                setCopiedHost(true);
                                setTimeout(() => setCopiedHost(false), 2000);
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-[11px] shrink-0"
                          >
                            {copiedHost ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedHost ? 'Tersalin' : 'Salin'}</span>
                          </button>
                        </div>
                        <a
                          href={getFirebaseAuthorizedDomainsUrl()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-[#DC2626]/35 bg-white dark:bg-[#1A1815] text-[#0F172A] dark:text-[#F3EFE8] font-semibold text-[11px]"
                        >
                          <span>Tambah ke Authorized Domains ({getFirebaseProjectId()})</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-0.5 text-center">
                  <button
                    type="button"
                    onClick={() => setShowAuthHelp((v) => !v)}
                    className="text-[11px] font-medium text-[#526075] dark:text-[#AEA598] hover:text-[#0F172A] dark:hover:text-[#F3EFE8] underline underline-offset-2"
                  >
                    {showAuthHelp
                      ? 'Sembunyikan bantuan masuk Google'
                      : 'Muncul "Akses diblokir: Error otorisasi"?'}
                  </button>
                </div>

                {showAuthHelp && (
                  <div className="rounded-xl border border-[#B45309]/35 bg-[#FFFBEB]/80 dark:bg-[#251E14] p-3.5 space-y-2.5 text-[11px] leading-relaxed text-[#78350F] dark:text-[#F0C070]">
                    <p className="font-semibold">
                      Cara mengatasi &ldquo;Akses diblokir: Error otorisasi&rdquo;:
                    </p>
                    <p>
                      1. Jika izin Drive diblokir sementara, masuk dengan akun Google saja terlebih
                      dahulu lalu hubungkan Drive nanti dari Beranda:
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleGoogleBasicSignIn()}
                      className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold text-xs hover:opacity-90 disabled:opacity-50"
                    >
                      Masuk Akun Google Saja (Hubungkan Drive Nanti)
                    </button>
                    <p>
                      2. Untuk mengaktifkan akses penuh pada proyek{' '}
                      <code className="font-mono-tabular font-semibold">
                        {getFirebaseProjectId()}
                      </code>
                      , buka Google Auth Platform, tambahkan email Gmail Anda ke{' '}
                      <strong>Test users</strong> atau tekan <strong>Publish App</strong>:
                    </p>
                    <a
                      href={getGoogleOAuthAudienceUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full min-h-[36px] px-3 py-1.5 rounded-lg border border-[#B45309]/40 bg-white dark:bg-[#1A1815] text-[#0F172A] dark:text-[#F3EFE8] font-semibold hover:border-[#18181B]"
                    >
                      <span>Buka Audience / Test Users ({getFirebaseProjectId()})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-[11px] text-[#526075] dark:text-[#AEA598] leading-relaxed border-t border-[#E2E6EE] dark:border-[#322D27] pt-4">
                <p>
                  • Partitur tersimpan langsung di perangkat Anda &amp; folder{' '}
                  <strong>Laras Etam</strong> pada Google Drive pribadi Anda.
                </p>
                <p>
                  • Aplikasi hanya mengakses berkas milik Laras Etam saja (tidak membaca file lain di Drive Anda).
                </p>
              </div>

              <div className="pt-1 flex items-center justify-center">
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
