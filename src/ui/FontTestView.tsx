import { ArrowLeft, FileText } from 'lucide-react';
import { KRIDHAMARDAWA_GUIDE_PDF_PATH } from '../notasi/fontLoader';

interface FontTestViewProps {
  nativeFontLoaded: boolean;
  useNativeFont: boolean;
  enableSs01: boolean;
  onToggleSs01: (val: boolean) => void;
  onBack: () => void;
}

export function FontTestView({
  nativeFontLoaded,
  useNativeFont,
  enableSs01,
  onToggleSs01,
  onBack,
}: FontTestViewProps) {
  const fontClass =
    nativeFontLoaded && useNativeFont
      ? `font-kridhamardawa kridhamardawa-liga ${enableSs01 ? 'kridhamardawa-ss01' : ''}`
      : 'font-mono-tabular';

  const samples = [
    { judul: 'Oktaf Sedheng', raw: '1 2 3 4 5 6 7' },
    { judul: 'Oktaf Alit (q w e r t y u · 87)', raw: 'q w e r t y u 87' },
    { judul: 'Oktaf Ageng (! @ # $ % ^ & · 97)', raw: '! @ # $ % ^ & 97' },
    { judul: 'Kolotomik Kethuk / Kenong / Kempul / Gong', raw: '=2 n6 p5 g3 )6' },
    { judul: 'Tanda Harga (J ½, K ¼, L ⅛)', raw: 'j35 k.12 l3561' },
    { judul: 'Plèsèdan Kěnòng & Kěmpùl (Q..U)', raw: 'nY5 pY3 gnW5' },
    { judul: 'Kempyung & Gembyung (ss02)', raw: '2/5 3/6 1/5' },
    { judul: 'Vokal & Rěbab (z x c · ? |)', raw: 'z2x3x2c1 ?j23 |j12' },
    { judul: 'Kěndhang & Penanda (B C D P · f s a o)', raw: "' B C D P f s a o" },
  ];

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-4xl w-full mx-auto space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={KRIDHAMARDAWA_GUIDE_PDF_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] hover:border-[#18181B]"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Petunjuk Teknis (PDF)</span>
          </a>
          <label className="inline-flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={enableSs01}
              onChange={(e) => onToggleSs01(e.target.checked)}
            />
            <span>Aktifkan ss01 (Kolotomik Tanpa Angka)</span>
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-[#E2E6EE] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-xl font-bold">Uji Karakter &amp; Ligatur Kridhamardawa</h1>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
              nativeFontLoaded && useNativeFont
                ? 'bg-[#15803D]/15 text-[#15803D] dark:text-[#7CC79A]'
                : 'bg-[#B45309]/15 text-[#B45309] dark:text-[#F0C070]'
            }`}
          >
            {nativeFontLoaded && useNativeFont
              ? 'Font Kridhamardawa Aktif'
              : 'Font Kridhamardawa Belum Terdeteksi (Pasang/Unggah .ttf di Pengaturan)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {samples.map((s) => (
            <div
              key={s.judul}
              className="rounded-lg border border-[#E2E6EE] dark:border-[#3A342C] p-3 space-y-1.5"
            >
              <div className="text-[11px] text-[#526075] dark:text-[#B5AB9C]">{s.judul}</div>
              <div className="font-mono-tabular text-[11px] opacity-75">Input: {s.raw}</div>
              <div
                className={`text-2xl py-1 ${fontClass} ${
                  s.judul.includes('ss02') ? 'kridhamardawa-ss02' : ''
                }`}
              >
                {s.raw}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
