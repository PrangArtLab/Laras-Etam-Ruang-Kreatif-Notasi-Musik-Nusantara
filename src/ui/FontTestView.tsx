import { useRef } from 'react';
import { ArrowLeft, CheckCircle2, Upload } from 'lucide-react';

interface FontTestViewProps {
  nativeFontLoaded: boolean;
  useNativeFont: boolean;
  enableSs01: boolean;
  onToggleSs01: (val: boolean) => void;
  onUploadFontFiles?: (files: FileList) => void;
  onBack: () => void;
}

export function FontTestView({
  nativeFontLoaded,
  useNativeFont,
  enableSs01,
  onToggleSs01,
  onUploadFontFiles,
  onBack,
}: FontTestViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);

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
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-4xl w-full mx-auto space-y-5 text-xs px-safe">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
        <div className="flex flex-wrap items-center gap-3">
          {onUploadFontFiles && (
            <>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90"
              >
                <Upload className="w-4 h-4" />
                <span>Unggah Font (.ttf)</span>
              </button>
              <input
                ref={fileRef}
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
            </>
          )}
          <label className="inline-flex items-center gap-2 font-medium min-h-[40px]">
            <input
              type="checkbox"
              checked={enableSs01}
              onChange={(e) => onToggleSs01(e.target.checked)}
              className="accent-[#18181B] dark:accent-[#E2A875]"
            />
            <span>Aktifkan ss01 (Kolotomik Tanpa Angka)</span>
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Uji Karakter &amp; Ligatur Kridhamardawa
          </h1>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
              nativeFontLoaded && useNativeFont
                ? 'bg-[#15803D]/15 text-[#15803D] dark:text-[#7CC79A]'
                : 'bg-[#B45309]/15 text-[#B45309] dark:text-[#F0C070]'
            }`}
          >
            {nativeFontLoaded && useNativeFont && <CheckCircle2 className="w-3.5 h-3.5" />}
            <span>
              {nativeFontLoaded && useNativeFont
                ? 'Font Kridhamardawa Aktif'
                : 'Font Belum Terpasang — Klik Unggah Font (.ttf)'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {samples.map((s) => (
            <div
              key={s.judul}
              className="rounded-xl border border-[#E2E6EE] dark:border-[#322D27] p-3.5 space-y-1.5"
            >
              <div className="text-[11px] text-[#526075] dark:text-[#AEA598]">{s.judul}</div>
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

