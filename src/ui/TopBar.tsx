import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileAudio,
  FileCode,
  FileText,
  FolderOpen,
  Home,
  Info,
  LogOut,
  Moon,
  Music2,
  PenTool,
  Printer,
  RefreshCw,
  Save,
  Settings,
  Share2,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { NotationMode } from '../model/types';

export type AppPage = 'home' | 'editor' | 'account' | 'settings' | 'about' | 'fonttest';

interface TopBarProps {
  currentPage: AppPage;
  scoreTitle: string;
  saveStatusText: string;
  localFileName: string | null;
  darkMode: boolean;
  userDisplayName: string | null;
  userVerified: boolean;
  hasValidationErrors: boolean;
  canShareCloud: boolean;
  notationMode?: NotationMode;
  biramaLabel?: string;
  onChangeNotasi?: (mode: NotationMode) => void;
  onOpenBirama?: () => void;
  onOpenCustomStudio?: () => void;
  onNavigatePage: (page: AppPage) => void;
  onChangeTitle: (nextTitle: string) => void;
  onToggleDarkMode: () => void;
  onOpenLocalFile: () => void;
  onSaveLocalFile: () => void;
  onSaveLocalFileAs: () => void;
  onPrintPdf: () => void;
  onExportPng: () => void;
  onExportTxtKridhamardawa: () => void;
  onExportTxtUnicode: () => void;
  onExportJson: () => void;
  onExportNeutralAngkaJson?: () => void;
  onExportWav: (sampleRate: 44100 | 48000) => void;
  onExportMidi: () => void;
  onShareReadOnly: () => void;
  onOpenPrintPreview: () => void;
  onOpenDownloadCenter: () => void;
  onLogout: () => void;
  dirtyCount?: number;
  isSyncing?: boolean;
  isOnline?: boolean;
  onSyncNow?: () => void;
}

export function TopBar({
  currentPage,
  scoreTitle,
  saveStatusText,
  localFileName,
  darkMode,
  userDisplayName,
  userVerified,
  hasValidationErrors,
  canShareCloud,
  notationMode,
  biramaLabel,
  onChangeNotasi,
  onOpenBirama,
  onOpenCustomStudio,
  onNavigatePage,
  onChangeTitle,
  onToggleDarkMode,
  onOpenLocalFile,
  onSaveLocalFile,
  onSaveLocalFileAs,
  onPrintPdf,
  onExportPng,
  onExportTxtKridhamardawa,
  onExportTxtUnicode,
  onExportJson,
  onExportNeutralAngkaJson,
  onExportWav,
  onExportMidi,
  onShareReadOnly,
  onOpenPrintPreview,
  onOpenDownloadCenter,
  onLogout,
  dirtyCount = 0,
  isSyncing = false,
  isOnline = true,
  onSyncNow,
}: TopBarProps) {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(scoreTitle);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftTitle(scoreTitle);
  }, [scoreTitle]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setFileMenuOpen(false);
        setExportMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navBtn = (page: AppPage, label: string, Icon: typeof Home) => {
    const active = currentPage === page || (page === 'about' && currentPage === 'fonttest');
    return (
      <button
        type="button"
        onClick={() => onNavigatePage(page)}
        className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
          active
            ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E] font-semibold'
            : 'text-[#526075] dark:text-[#AEA598] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] hover:text-[#0F172A] dark:hover:text-[#F3EFE8]'
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <header
      ref={menuWrapRef}
      className="no-print sticky top-0 z-40 pt-safe px-safe bg-white/95 dark:bg-[#1A1815]/95 backdrop-blur border-b border-[#E2E6EE] dark:border-[#322D27] shrink-0"
    >
      <div className="min-h-[52px] md:h-14 px-3 md:px-5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Kiri: Brand + Navigasi Utama (Hanya Beranda & Tentang saat masuk; Editor tampil saat menyunting) */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigatePage('home')}
            className="flex items-center gap-2 shrink-0 min-h-[40px] focus:outline-none"
            title="Beranda Laras Etam"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
              alt="Logo Laras Etam"
              className="h-8 w-auto object-contain drop-shadow-[0_1px_4px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
            />
            <div className="hidden md:flex flex-col items-start leading-none">
              <span className="font-display font-bold text-base tracking-wide text-[#18181B] dark:text-[#E2A875]">
                Laras Etam
              </span>
              <span className="text-[10px] text-[#526075] dark:text-[#AEA598]">
                Notasi Musik Nusantara
              </span>
            </div>
          </button>

          <nav aria-label="Navigasi Utama" className="flex items-center gap-1">
            {navBtn('home', 'Beranda', Home)}
            {currentPage === 'editor' && navBtn('editor', 'Editor', Music2)}
            {navBtn('about', 'Tentang', Info)}
          </nav>
        </div>

        {/* Tengah: Judul Partitur & Status Simpan (hanya di Editor) */}
        {currentPage === 'editor' ? (
          <div className="hidden lg:flex items-center gap-2 min-w-0 max-w-md">
            {editingTitle ? (
              <input
                type="text"
                value={draftTitle}
                autoFocus
                aria-label="Judul partitur"
                onChange={(e) => setDraftTitle(e.target.value)}
                onBlur={() => {
                  setEditingTitle(false);
                  if (draftTitle.trim() && draftTitle !== scoreTitle) {
                    onChangeTitle(draftTitle.trim());
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setEditingTitle(false);
                    if (draftTitle.trim() && draftTitle !== scoreTitle) {
                      onChangeTitle(draftTitle.trim());
                    }
                  } else if (e.key === 'Escape') {
                    setDraftTitle(scoreTitle);
                    setEditingTitle(false);
                  }
                }}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#18181B] dark:border-[#E2A875] bg-[#F5F7FA] dark:bg-[#25211D] focus:outline-none w-52"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingTitle(true)}
                title="Klik untuk mengganti judul"
                className="text-xs font-semibold truncate max-w-[200px] px-2.5 py-1 rounded-lg hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
              >
                {scoreTitle || 'Gending/Partitur Tanpa Judul'}
              </button>
            )}
            <span className="text-[11px] text-[#526075] dark:text-[#AEA598] whitespace-nowrap">
              {saveStatusText}
              {localFileName ? ` · ${localFileName}` : ''}
            </span>
            {onOpenBirama && biramaLabel && notationMode !== 'kepatihan' && (
              <button
                type="button"
                onClick={onOpenBirama}
                title="Atur tanda birama manual"
                className="hidden xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[11px] font-mono-tabular hover:border-[#18181B] dark:hover:border-[#E2A875] whitespace-nowrap"
              >
                <Clock className="w-3 h-3 text-[#18181B] dark:text-[#E2A875]" />
                <span>{biramaLabel}</span>
              </button>
            )}
            {onChangeNotasi && notationMode && (
              <div className="hidden xl:inline-flex rounded-lg border border-[#E2E6EE] dark:border-[#322D27] overflow-hidden shrink-0">
                {(
                  [
                    ['kepatihan', 'Kepatihan'],
                    ['angka', 'Angka'],
                    ['gabungan', 'Blend'],
                  ] as const
                ).map(([m, lbl]) => {
                  const isActive =
                    m === 'gabungan'
                      ? notationMode === 'gabungan' || notationMode === 'ganda' || notationMode === 'umum'
                      : notationMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChangeNotasi(m)}
                      className={`px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                        isActive
                          ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E]'
                          : 'bg-white dark:bg-[#1A1815] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            )}
            {onOpenCustomStudio && (
              <button
                type="button"
                onClick={onOpenCustomStudio}
                title="Studio Notasi Kustom (.npack)"
                className="hidden 2xl:inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-[11px] hover:border-[#18181B] dark:hover:border-[#E2A875] whitespace-nowrap"
              >
                <PenTool className="w-3 h-3 text-[#18181B] dark:text-[#E2A875]" />
                <span>.npack</span>
              </button>
            )}
          </div>
        ) : (
          <div className="hidden sm:block" />
        )}

        {/* Kanan: Kontrol Berkas/Ekspor (di Editor), Toggle Tema, Menu Akun */}
        <div className="flex items-center gap-1.5 shrink-0">
          {currentPage === 'editor' && (
            <>
              {/* Dropdown Berkas Lokal */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setFileMenuOpen((v) => !v);
                    setExportMenuOpen(false);
                    setUserMenuOpen(false);
                  }}
                  aria-label="Menu Berkas"
                  className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-medium hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Berkas</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>
                {fileMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-xl py-1.5 z-50 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setFileMenuOpen(false);
                        onOpenLocalFile();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Buka File Perangkat (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFileMenuOpen(false);
                        onSaveLocalFile();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan ke Perangkat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFileMenuOpen(false);
                        onSaveLocalFileAs();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Save className="w-3.5 h-3.5 opacity-70" />
                      <span>Simpan Sebagai (.json)...</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Dropdown Ekspor & Cetak */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen((v) => !v);
                    setFileMenuOpen(false);
                    setUserMenuOpen(false);
                  }}
                  aria-label="Menu Ekspor"
                  className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-medium hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Ekspor</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>
                {exportMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-xl py-1.5 z-50 text-xs max-h-[75dvh] overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onOpenPrintPreview();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Pratinjau Cetak / PDF</span>
                    </button>
                    <button
                      type="button"
                      disabled={hasValidationErrors}
                      onClick={() => {
                        setExportMenuOpen(false);
                        onPrintPdf();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center justify-between hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] disabled:opacity-45"
                    >
                      <span className="flex items-center gap-2.5">
                        <Printer className="w-3.5 h-3.5" />
                        <span>Cetak Langsung / PDF</span>
                      </span>
                      {hasValidationErrors && (
                        <span className="text-[10px] text-[#DC2626]">Galat aktif</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportPng();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Gambar Halaman (.png)</span>
                    </button>
                    <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportTxtKridhamardawa();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Teks Kridhamardawa (.txt)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportTxtUnicode();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Teks Unicode Umum (.txt)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportJson();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      <span>Partitur JSON (.laras.json)</span>
                    </button>
                    {onExportNeutralAngkaJson && (
                      <button
                        type="button"
                        onClick={() => {
                          setExportMenuOpen(false);
                          onExportNeutralAngkaJson();
                        }}
                        className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                      >
                        <FileCode className="w-3.5 h-3.5" />
                        <span>JSON Not Angka (.notangka.json)</span>
                      </button>
                    )}
                    <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportWav(48000);
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileAudio className="w-3.5 h-3.5" />
                      <span>Audio WAV 48 kHz</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportWav(44100);
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileAudio className="w-3.5 h-3.5" />
                      <span>Audio WAV 44.1 kHz</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportMidi();
                      }}
                      className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Music2 className="w-3.5 h-3.5" />
                      <span>Berkas MIDI (.mid)</span>
                    </button>
                    {canShareCloud && (
                      <>
                        <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />
                        <button
                          type="button"
                          onClick={() => {
                            setExportMenuOpen(false);
                            onShareReadOnly();
                          }}
                          className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 text-[#18181B] dark:text-[#E2A875] font-medium hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Bagikan Tautan Baca-Saja</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Tombol Sinkron Cloud & Google Drive */}
          {onSyncNow && (
            <button
              type="button"
              disabled={!isOnline || isSyncing}
              onClick={onSyncNow}
              title={
                !isOnline
                  ? 'Perangkat sedang luring — perubahan tersimpan lokal'
                  : dirtyCount > 0
                  ? `${dirtyCount} partitur menunggu sinkronisasi ke Cloud & Google Drive`
                  : 'Sinkronkan dengan Cloud & Google Drive'
              }
              className="hidden sm:inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-medium hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>
                {isSyncing
                  ? 'Sinkron...'
                  : dirtyCount > 0
                  ? `Sinkron (${dirtyCount})`
                  : 'Sinkron'}
              </span>
            </button>
          )}

          {/* Toggle Gelap / Terang */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Dropdown Menu Profil Akun (Berisi Akun, Pengaturan, Unduh & Cadangan, Keluar) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setFileMenuOpen(false);
                setExportMenuOpen(false);
              }}
              aria-label="Menu Profil dan Pengaturan"
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                currentPage === 'account' || currentPage === 'settings'
                  ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E]'
                  : 'border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
              }`}
            >
              <UserCircle2 className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline max-w-[110px] truncate">
                {userDisplayName ? userDisplayName.split('@')[0] : 'Akun'}
              </span>
              {userDisplayName && userVerified && (
                <CheckCircle2 className="w-3 h-3 text-[#15803D] dark:text-[#7CC79A] shrink-0" />
              )}
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-xl py-1.5 z-50 text-xs">
                <div className="px-3.5 py-2 border-b border-[#E2E6EE] dark:border-[#322D27]">
                  <div className="font-semibold truncate text-[#0F172A] dark:text-[#F3EFE8]">
                    {userDisplayName || 'Pengguna Laras Etam'}
                  </div>
                  <div className="text-[11px] text-[#526075] dark:text-[#AEA598]">
                    {userVerified ? 'Sinkronisasi Cloud Aktif' : 'Menunggu Verifikasi Email'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onNavigatePage('account');
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                >
                  <UserCircle2 className="w-4 h-4" />
                  <span>Profil &amp; Akun Cloud</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onNavigatePage('settings');
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                >
                  <Settings className="w-4 h-4" />
                  <span>Pengaturan &amp; Font</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onOpenDownloadCenter();
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Offline &amp; Cadangan</span>
                </button>
                <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full min-h-[40px] px-3.5 py-2 text-left flex items-center gap-2.5 text-[#DC2626] dark:text-[#F08A80] font-semibold hover:bg-[#DC2626]/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
