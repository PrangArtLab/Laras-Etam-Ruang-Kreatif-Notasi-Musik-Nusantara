import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  FileAudio,
  FileCode,
  FileText,
  FolderOpen,
  HardDrive,
  Home,
  Info,
  LogOut,
  Menu,
  Moon,
  Music2,
  Printer,
  RefreshCw,
  Save,
  Settings,
  SlidersHorizontal,
  Sun,
  Upload,
  UserCircle2,
} from 'lucide-react';

export type AppPage = 'home' | 'editor' | 'account' | 'settings' | 'about' | 'fonttest' | 'rundown';

interface TopBarProps {
  currentPage: AppPage;
  scoreTitle: string;
  saveStatusText: string;
  localFileName: string | null;
  darkMode: boolean;
  userDisplayName: string | null;
  userVerified: boolean;
  hasValidationErrors: boolean;
  instrumentPanelOpen?: boolean;
  activeTrackLabel?: string;
  onToggleInstrumentPanel?: () => void;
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
  onExportMusicXml?: () => void;
  onExportWav: (sampleRate: 44100 | 48000) => void;
  onExportMidi: () => void;
  onOpenPrintPreview: () => void;
  onOpenDownloadCenter: () => void;
  onLogout: () => void;
  dirtyCount?: number;
  isSyncing?: boolean;
  isOnline?: boolean;
  driveConnected?: boolean;
  driveSyncMode?: 'auto' | 'manual';
  driveFolderUrl?: string | null;
  driveFolderName?: string | null;
  onChangeDriveSyncMode?: (mode: 'auto' | 'manual') => void;
  onSyncNow?: () => void;
  nativeFontLoaded?: boolean;
  onUploadFontFiles?: (files: FileList) => void;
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
  instrumentPanelOpen = false,
  activeTrackLabel,
  onToggleInstrumentPanel,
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
  onExportMusicXml,
  onExportWav,
  onExportMidi,
  onOpenPrintPreview,
  onOpenDownloadCenter,
  onLogout,
  dirtyCount = 0,
  isSyncing = false,
  isOnline = true,
  driveConnected = false,
  driveSyncMode = 'auto',
  driveFolderUrl = null,
  driveFolderName = 'Laras Etam',
  onChangeDriveSyncMode,
  onSyncNow,
  nativeFontLoaded = false,
  onUploadFontFiles,
}: TopBarProps) {
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [hubMenuOpen, setHubMenuOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(scoreTitle);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const fontInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftTitle(scoreTitle);
  }, [scoreTitle]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
        setHubMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navLink = (page: AppPage, label: string, Icon: typeof Home) => {
    const active =
      currentPage === page ||
      (page === 'settings' && (currentPage === 'about' || currentPage === 'fonttest'));
    return (
      <button
        type="button"
        onClick={() => {
          setExportMenuOpen(false);
          setHubMenuOpen(false);
          onNavigatePage(page);
        }}
        className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors border-b-2 ${
          active
            ? 'border-[#18181B] dark:border-[#E2A875] text-[#0F172A] dark:text-[#E2A875] font-semibold'
            : 'border-transparent text-[#526075] dark:text-[#AEA598] hover:text-[#0F172A] dark:hover:text-[#F3EFE8] font-medium'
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
      className="no-print sticky top-0 z-40 pt-safe px-safe bg-white/95 dark:bg-[#1A1815]/95 backdrop-blur-md border-b border-[#E2E6EE] dark:border-[#322D27] shrink-0"
    >
      <div className="min-h-[52px] md:h-14 px-3 md:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zona 1: Wordmark 1-Baris + 4 Tautan Navigasi Bersih (Desktop) */}
        <div className="flex items-center gap-6 min-w-0">
          <button
            type="button"
            onClick={() => {
              setExportMenuOpen(false);
              setHubMenuOpen(false);
              onNavigatePage('home');
            }}
            className="flex items-center gap-2 shrink-0 min-h-[38px] focus:outline-none whitespace-nowrap"
            title="Beranda Laras Etam"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
              alt="Logo Laras Etam"
              className="h-7 w-auto object-contain drop-shadow-[0_1px_4px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
            />
            <span className="font-display font-bold text-base tracking-tight text-[#0F172A] dark:text-[#E2A875] whitespace-nowrap">
              Laras Etam
            </span>
          </button>

          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-2">
            {navLink('home', 'Beranda', Home)}
            {navLink('editor', 'Editor', Music2)}
            {navLink('rundown', 'Acara', Calendar)}
            {navLink('settings', 'Pengaturan', Settings)}
          </nav>
        </div>

        {/* Zona 2: Judul Partitur & Status Simpan Ringkas (khusus di Editor) */}
        {currentPage === 'editor' ? (
          <div className="flex items-center gap-2 min-w-0 max-w-[160px] sm:max-w-xs lg:max-w-md">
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
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#18181B] dark:border-[#E2A875] bg-[#F5F7FA] dark:bg-[#25211D] focus:outline-none w-36 sm:w-52"
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditingTitle(true)}
                title="Klik untuk mengganti judul partitur"
                className="text-xs font-semibold truncate px-2 py-1 rounded-lg hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] text-[#0F172A] dark:text-[#F3EFE8]"
              >
                {scoreTitle || 'Partitur Tanpa Judul'}
              </button>
            )}
            <span className="hidden lg:inline text-[11px] text-[#526075] dark:text-[#AEA598] whitespace-nowrap truncate max-w-[140px]">
              {saveStatusText}
              {localFileName ? ` · ${localFileName}` : ''}
            </span>
          </div>
        ) : (
          <div className="hidden md:block" />
        )}

        {/* Zona 3: Maksimal 2 Kontrol Aksi Utama yang Rapi */}
        <div className="flex items-center gap-2 shrink-0">
          {currentPage === 'editor' ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setExportMenuOpen((v) => !v);
                  setHubMenuOpen(false);
                }}
                aria-label="Menu Ekspor dan Cetak"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Ekspor</span>
                <ChevronDown className="w-3 h-3 opacity-75" />
              </button>
              {exportMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-xl py-1.5 z-50 text-xs max-h-[75dvh] overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onOpenPrintPreview();
                    }}
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center justify-between hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] disabled:opacity-45"
                  >
                    <span className="flex items-center gap-2.5">
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak Langsung / PDF</span>
                    </span>
                    {hasValidationErrors && (
                      <span className="text-[10px] text-[#DC2626] dark:text-[#F08A80]">Galat</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportPng();
                    }}
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                      className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      <span>JSON Not Angka (.notangka.json)</span>
                    </button>
                  )}
                  {onExportMusicXml && (
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportMusicXml();
                      }}
                      className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FileCode className="w-3.5 h-3.5" />
                      <span>MusicXML (.musicxml)</span>
                    </button>
                  )}
                  <div className="my-1 border-t border-[#E2E6EE] dark:border-[#322D27]" />
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onExportWav(48000);
                    }}
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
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
                    className="w-full min-h-[42px] px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                  >
                    <Music2 className="w-3.5 h-3.5" />
                    <span>Berkas MIDI (.mid)</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#E2A875]" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          {/* Menu Studio Terpadu (Berkas, Drive, Tema, Akun) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setHubMenuOpen((v) => !v);
                setExportMenuOpen(false);
              }}
              aria-expanded={hubMenuOpen}
              aria-label="Menu Studio, Berkas, Drive, dan Akun"
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                hubMenuOpen || currentPage === 'account'
                  ? 'border-[#18181B] dark:border-[#E2A875] bg-[#EEF1F6] dark:bg-[#25211D] text-[#0F172A] dark:text-[#E2A875]'
                  : 'border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
              }`}
            >
              {currentPage === 'editor' ? (
                <>
                  <Menu className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Menu</span>
                </>
              ) : (
                <>
                  <UserCircle2 className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {userDisplayName ? userDisplayName.split('@')[0] : 'Akun'}
                  </span>
                </>
              )}
              {dirtyCount > 0 && (
                <span className="font-mono-tabular text-[10px] text-[#B45309] dark:text-[#F0C070]">
                  ({dirtyCount})
                </span>
              )}
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {hubMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-72 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] shadow-xl p-2 z-50 text-xs space-y-1.5 max-h-[80dvh] overflow-y-auto">
                {/* Identitas Pengguna */}
                <div className="px-2.5 py-2 border-b border-[#E2E6EE] dark:border-[#322D27]">
                  <div className="font-semibold truncate text-[#0F172A] dark:text-[#F3EFE8]">
                    {userDisplayName || 'Pengguna Laras Etam'}
                  </div>
                  <div className="text-[11px] text-[#526075] dark:text-[#AEA598]">
                    {!isOnline
                      ? 'Mode Luring · Tersimpan di Perangkat'
                      : driveConnected
                      ? `Drive "${driveFolderName || 'Laras Etam'}" · ${
                          driveSyncMode === 'auto' ? 'Otomatis' : 'Manual'
                        }`
                      : userVerified
                      ? 'Penyimpanan Lokal Aktif'
                      : 'Menunggu Verifikasi Email'}
                  </div>
                </div>

                {/* Aksi Khusus Editor */}
                {currentPage === 'editor' && (
                  <div className="space-y-0.5 pb-1.5 border-b border-[#E2E6EE] dark:border-[#322D27]">
                    {onToggleInstrumentPanel && (
                      <button
                        type="button"
                        onClick={() => {
                          setHubMenuOpen(false);
                          onToggleInstrumentPanel();
                        }}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                      >
                        <span className="flex items-center gap-2.5">
                          <SlidersHorizontal className="w-4 h-4" />
                          <span>{instrumentPanelOpen ? 'Tutup Panel Instrumen' : 'Panel Instrumen'}</span>
                        </span>
                        {activeTrackLabel && (
                          <span className="text-[10px] text-[#526075] dark:text-[#AEA598] truncate max-w-[90px]">
                            {activeTrackLabel}
                          </span>
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setHubMenuOpen(false);
                        onOpenLocalFile();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <FolderOpen className="w-4 h-4" />
                      <span>Buka File Perangkat (.json)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHubMenuOpen(false);
                        onSaveLocalFile();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Save className="w-4 h-4" />
                      <span>Simpan ke Perangkat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHubMenuOpen(false);
                        onSaveLocalFileAs();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <Save className="w-4 h-4 opacity-70" />
                      <span>Simpan Sebagai (.json)...</span>
                    </button>
                  </div>
                )}

                {/* Kontrol Ringkas Google Drive */}
                {(onSyncNow || onChangeDriveSyncMode) && (
                  <div className="space-y-1.5 pb-1.5 border-b border-[#E2E6EE] dark:border-[#322D27]">
                    {onChangeDriveSyncMode && (
                      <div className="grid grid-cols-2 gap-1.5 px-1">
                        <button
                          type="button"
                          onClick={() => onChangeDriveSyncMode('auto')}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-center font-medium transition-colors ${
                            driveSyncMode === 'auto'
                              ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#E2A875] dark:bg-[#E2A875] dark:text-[#11100E] font-semibold'
                              : 'border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
                          }`}
                        >
                          Drive Otomatis
                        </button>
                        <button
                          type="button"
                          onClick={() => onChangeDriveSyncMode('manual')}
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-center font-medium transition-colors ${
                            driveSyncMode === 'manual'
                              ? 'border-[#18181B] bg-[#18181B] text-white dark:border-[#E2A875] dark:bg-[#E2A875] dark:text-[#11100E] font-semibold'
                              : 'border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
                          }`}
                        >
                          Drive Manual
                        </button>
                      </div>
                    )}

                    {onSyncNow && (
                      <button
                        type="button"
                        disabled={!isOnline || isSyncing}
                        onClick={() => {
                          setHubMenuOpen(false);
                          onSyncNow();
                        }}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D] disabled:opacity-45 font-semibold"
                      >
                        <span className="flex items-center gap-2.5">
                          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                          <span>
                            {driveConnected ? 'Sinkronkan Drive Sekarang' : 'Hubungkan & Sinkronkan Drive'}
                          </span>
                        </span>
                        {driveConnected && isOnline && dirtyCount === 0 && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#7CC79A] shrink-0" />
                        )}
                      </button>
                    )}

                    {driveFolderUrl && (
                      <a
                        href={driveFolderUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setHubMenuOpen(false)}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                      >
                        <HardDrive className="w-4 h-4" />
                        <span>Buka Folder di Google Drive</span>
                      </a>
                    )}
                  </div>
                )}

                {/* Navigasi Pengaturan, Tema, Tentang, & Akun */}
                <div className="space-y-0.5">
                  {currentPage === 'editor' && (
                    <button
                      type="button"
                      onClick={() => {
                        onToggleDarkMode();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <span className="flex items-center gap-2.5">
                        {darkMode ? <Sun className="w-4 h-4 text-[#E2A875]" /> : <Moon className="w-4 h-4" />}
                        <span>{darkMode ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}</span>
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setHubMenuOpen(false);
                      onNavigatePage('account');
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                  >
                    <UserCircle2 className="w-4 h-4" />
                    <span>Akun &amp; Kelola Folder Drive</span>
                  </button>

                  {onUploadFontFiles && (
                    <button
                      type="button"
                      onClick={() => {
                        setHubMenuOpen(false);
                        fontInputRef.current?.click();
                      }}
                      className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between gap-2 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Upload className="w-4 h-4" />
                        <span>Unggah Font (.ttf)</span>
                      </span>
                      {nativeFontLoaded && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] dark:text-[#7CC79A] shrink-0" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setHubMenuOpen(false);
                      onNavigatePage('settings');
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Pengaturan &amp; Font Kridhamardawa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHubMenuOpen(false);
                      onOpenDownloadCenter();
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Arsip Cadangan &amp; Versi Offline</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHubMenuOpen(false);
                      onNavigatePage('about');
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                  >
                    <Info className="w-4 h-4" />
                    <span>Tentang, Kredit &amp; Uji Font</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-[#E2E6EE] dark:border-[#322D27]">
                  <button
                    type="button"
                    onClick={() => {
                      setHubMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg text-left flex items-center gap-2.5 text-[#DC2626] dark:text-[#F08A80] font-semibold hover:bg-[#DC2626]/10"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar dari Akun</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {onUploadFontFiles && (
        <input
          ref={fontInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadFontFiles(e.target.files);
            }
            e.target.value = '';
          }}
        />
      )}
    </header>
  );
}
