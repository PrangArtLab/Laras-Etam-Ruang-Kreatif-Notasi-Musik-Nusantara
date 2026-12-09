import { FileType2, ShieldCheck } from 'lucide-react';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

export function AboutPrivacyView({ onOpenFontTest }: { onOpenFontTest: () => void }) {
  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 max-w-4xl w-full mx-auto space-y-6 text-xs px-safe">
      <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="bg-white px-3 py-2 rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
            alt="Logo Laras Etam"
            className="h-16 sm:h-20 w-auto object-contain"
          />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#181512] dark:text-[#F3EFE8]">
            Laras Etam — Ruang Kreatif Notasi Musik Nusantara
          </h1>
          <p className="text-xs sm:text-sm text-[#5F584F] dark:text-[#AEA598] leading-relaxed">
            Editor partitur Notasi Kepatihan dan Not Angka untuk seni karawitan Jawa, dirancang
            mengikuti <em>Petunjuk Teknis Font Kridhamardawa</em> agar dapat digunakan di Windows,
            Mac, tablet, iPhone, dan Android.
          </p>
        </div>
      </section>

      {/* Powered by PrangArt Lab */}
      <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="bg-[#F8F6F2] px-4 py-3 rounded-xl border border-[#E2DDD4] dark:border-[#322D27] shrink-0 flex items-center justify-center">
          <img
            src={`${import.meta.env.BASE_URL}images/prangart-lab-logo.png`}
            alt="Logo PrangArt Lab"
            className="h-16 sm:h-20 w-auto object-contain"
          />
        </div>
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6B1F] dark:text-[#E8C170]">
            Pengembang &amp; Penyelenggara Studio
          </div>
          <h2 className="font-display text-xl font-bold text-[#181512] dark:text-[#F3EFE8]">
            Powered by PrangArt Lab
          </h2>
          <p className="text-xs text-[#5F584F] dark:text-[#AEA598] leading-relaxed">
            Laras Etam dikembangkan oleh <strong>PrangArt Lab</strong> sebagai ruang kreasi dan
            pengarsipan digital partitur karawitan Nusantara modern dengan dukungan sinkronisasi
            cloud dan operasi luring penuh.
          </p>
        </div>
      </section>

      {/* Kredit Sistem Notasi Kridhamardawa */}
      <section className="rounded-2xl border border-[#7A4A2B]/35 dark:border-[#E2A875]/35 bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#181512] dark:text-[#F3EFE8]">
            Kredit Sistem &amp; Pengujian Font Kridhamardawa
          </h2>
          <button
            type="button"
            onClick={onOpenFontTest}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90 transition-opacity"
          >
            <FileType2 className="w-4 h-4" />
            <span>Buka Halaman Uji Karakter Font</span>
          </button>
        </div>
        <p className="font-semibold text-[#181512] dark:text-[#F3EFE8] leading-relaxed">
          {KRIDHAMARDAWA_CREDIT}
        </p>
        <p className="text-[#5F584F] dark:text-[#AEA598] leading-relaxed">
          Demi menjaga integritas tabel ligatur OpenType (<code>liga</code>, <code>clig</code>,{' '}
          <code>dlig</code>, <code>ss01</code>, <code>ss02</code>), aplikasi ini tidak
          menyertakan berkas font terkonversi yang rusak. Anda dapat mengunggah berkas{' '}
          <code>.ttf</code> resmi dari Karaton Ngayogyakarta Hadiningrat pada menu{' '}
          <strong>Pengaturan</strong> (melalui menu Profil di kanan atas) untuk disimpan langsung
          di IndexedDB perangkat Anda.
        </p>
      </section>

      {/* Privasi & UU No. 27 Tahun 2022 */}
      <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold text-[#181512] dark:text-[#F3EFE8]">
          <ShieldCheck className="w-5 h-5 text-[#2F6F4A] dark:text-[#7CC79A] shrink-0" />
          <span>Kebijakan Privasi &amp; Pelindungan Data Pribadi (UU No. 27 Tahun 2022)</span>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-[#5F584F] dark:text-[#AEA598] leading-relaxed">
          <li>
            <strong>Akses Terautentikasi:</strong> Masuk akun diperlukan untuk membuka studio
            Laras Etam dan mengelola partitur Anda secara aman.
          </li>
          <li>
            <strong>Sinkronisasi Cloud &amp; Cadangan Lokal:</strong> Bila Anda masuk dengan akun
            terverifikasi, partitur disimpan pada dokumen pribadi Firestore Anda (
            <code>users/{'{uid}'}</code>) yang hanya dapat diakses oleh akun Anda sendiri, sekaligus
            tersimpan lokal di IndexedDB perangkat untuk kesiapan offline.
          </li>
          <li>
            <strong>Hak Portabilitas &amp; Penghapusan:</strong> Di halaman <strong>Akun</strong>,
            Anda dapat mengunduh arsip JSON seluruh data cloud Anda atau menghapus akun beserta
            seluruh data secara permanen kapan saja.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-[#E2DDD4] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-1.5">
        <h2 className="font-semibold text-sm text-[#181512] dark:text-[#F3EFE8]">
          Lisensi Kode Sumber
        </h2>
        <p className="text-[#5F584F] dark:text-[#AEA598] leading-relaxed">
          Kode sumber aplikasi Laras Etam dilisensikan di bawah lisensi MIT dan dikembangkan oleh
          PrangArt Lab. Kredit sistem notasi dan ketentuan penggunaan Font Kridhamardawa tetap
          tunduk pada ketentuan resmi Karaton Ngayogyakarta Hadiningrat.
        </p>
      </section>
    </main>
  );
}
