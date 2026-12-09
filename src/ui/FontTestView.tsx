import { ArrowLeft } from 'lucide-react';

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
    { judul: 'Oktaf Alit (q w e r t y u)', raw: 'q w e r t y u' },
    { judul: 'Oktaf Ageng (! @ # $ % ^ &)', raw: '! @ # $ % ^ &' },
    { judul: 'Kolotomik Kethuk / Kenong / Kempul / Gong', raw: 't2 n6 p5 g3' },
    { judul: 'Garis Durasi (J 1/2, K 1/4, L 1/8)', raw: 'j35 k.12 l3561' },
    { judul: 'Kempyung (ss02)', raw: '2/5 3/6 1/5' },
  ];

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-4xl w-full mx-auto space-y-5 text-xs">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
        <label className="inline-flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={enableSs01}
            onChange={(e) => onToggleSs01(e.target.checked)}
          />
          <span>Aktifkan ss01 (Kolotomik Tanpa Angka)</span>
        </label>
      </div>

      <div className="rounded-xl border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold">Uji Karakter &amp; Ligatur Kridhamardawa</h1>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
              nativeFontLoaded && useNativeFont
                ? 'bg-[#2F6F4A]/15 text-[#2F6F4A] dark:text-[#7CC79A]'
                : 'bg-[#8A5A00]/15 text-[#8A5A00] dark:text-[#F0C070]'
            }`}
          >
            {nativeFontLoaded && useNativeFont
              ? 'Font Kridhamardawa Native Aktif'
              : 'Mode Fallback SVG (Unggah .ttf di Pengaturan)'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {samples.map((s) => (
            <div
              key={s.judul}
              className="rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] p-3 space-y-1.5"
            >
              <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">{s.judul}</div>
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

          {/* Contoh Plesedan CSS Superskrip */}
          <div className="rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] p-3 space-y-1.5">
            <div className="text-[11px] text-[#6B6257] dark:text-[#B5AB9C]">
              Plèsèdan (.plesedan-sup)
            </div>
            <div className="font-mono-tabular text-[11px] opacity-75">nQ6 → Kenong 6 plèsèdan 1</div>
            <div className={`text-2xl py-1 ${fontClass}`}>
              n6<span className="plesedan-sup">q</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
