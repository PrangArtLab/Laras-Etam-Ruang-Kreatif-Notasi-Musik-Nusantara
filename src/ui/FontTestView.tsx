import { useState, useRef } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Sparkles, Upload } from 'lucide-react';
import { ALL_SYMBOLS_LOOKUP, KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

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
  const [customText, setCustomText] = useState('=2 n6 p5 g3 )6 j35 k.12 l3561');
  const [copied, setCopied] = useState(false);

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

  const handleCopyText = () => {
    navigator.clipboard.writeText(customText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-4xl w-full mx-auto space-y-6 text-xs px-safe">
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

      {/* Bagian TTF dalam Bentuk Teks & Live Converter */}
      <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#B45309] dark:text-[#E2A875]" />
            <h1 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
              TTF dalam Bentuk Teks &amp; Konverter Langsung
            </h1>
          </div>
          <span className="text-[11px] text-[#526075] dark:text-[#AEA598]">
            Format Teks Kridhamardawa (Karaton Ngayogyakarta Hadiningrat)
          </span>
        </div>

        <p className="text-[#526075] dark:text-[#AEA598] leading-relaxed">
          Karakter TTF Kridhamardawa dapat diketik dan disalin secara langsung sebagai string teks biasa. Ketika font Kridhamardawa terpasang, teks di bawah ini akan otomatis merender simbol notasi kepatihan dengan ligatur yang sempurna.
        </p>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[#0F172A] dark:text-[#F3EFE8]">Ketik Teks Notasi / Kode TTF:</span>
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#F8FAFC] dark:hover:bg-[#26221D]"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Tersalin!' : 'Salin Teks'}</span>
            </button>
          </div>
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#11100E] text-[#0F172A] dark:text-[#F3EFE8] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#B45309]"
            placeholder="Ketik string notasi..."
          />
          <div className="p-4 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#FDFBF7] dark:bg-[#12110F] min-h-[70px] flex items-center">
            <div className={`text-3xl ${fontClass}`}>
              {customText || '(Ketik sesuatu di atas)'}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Uji Karakter &amp; Ligatur Standar Kridhamardawa
          </h2>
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

      {/* Tabel Rujukan Simbol & Karakter TTF */}
      <div className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F3EFE8]">
          Tabel Rujukan Simbol &amp; Karakter TTF
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E6EE] dark:border-[#322D27] text-[#526075] dark:text-[#AEA598]">
                <th className="py-2 px-3">Nama Simbol</th>
                <th className="py-2 px-3">Kode / Tombol</th>
                <th className="py-2 px-3">Karakter Font</th>
                <th className="py-2 px-3">Hasil Render TTF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE] dark:divide-[#322D27]">
              {ALL_SYMBOLS_LOOKUP.slice(0, 24).map((sym) => (
                <tr key={sym.kode} className="hover:bg-[#F8FAFC] dark:hover:bg-[#22201C]">
                  <td className="py-2.5 px-3 font-medium text-[#0F172A] dark:text-[#F3EFE8]">{sym.label}</td>
                  <td className="py-2.5 px-3 font-mono text-[#526075] dark:text-[#AEA598]">{sym.tombol}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#B45309] dark:text-[#E2A875]">{sym.karakterFont}</td>
                  <td className={`py-2.5 px-3 text-xl ${fontClass}`}>{sym.karakterFont}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="text-center text-[11px] text-[#526075] dark:text-[#AEA598] pb-4">
        {KRIDHAMARDAWA_CREDIT}
      </div>
    </main>
  );
}
