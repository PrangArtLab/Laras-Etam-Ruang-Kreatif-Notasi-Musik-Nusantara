import { FileType2, ShieldCheck } from 'lucide-react';
import { KRIDHAMARDAWA_CREDIT } from '../notasi/kridhamardawa';

export function AboutPrivacyView({ onOpenFontTest }: { onOpenFontTest: () => void }) {
  return (
    <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8 max-w-4xl w-full mx-auto space-y-6 text-xs px-safe">
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img
          src={`${import.meta.env.BASE_URL}images/laras-etam-logo.png`}
          alt="Logo Laras Etam"
          className="h-20 sm:h-24 w-auto object-contain shrink-0 drop-shadow-[0_4px_12px_rgba(24,21,18,0.12)] dark:drop-shadow-[0_6px_16px_rgba(0,0,0,0.5)]"
        />
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Laras Etam — Ruang Kreatif Notasi Musik Nusantara
          </h1>
          <p className="text-xs sm:text-sm text-[#526075] dark:text-[#AEA598] leading-relaxed">
            Ruang kreatif penulisan, penyuntingan, pemutaran audio, dan penerbitan partitur notasi
            musik Nusantara maupun not angka modern untuk Windows, Mac, tablet, iPhone, dan Android.
          </p>
        </div>
      </section>

      {/* Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 flex flex-col items-center sm:items-start gap-4">
        <div className="flex items-center gap-3.5 shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}images/prangart-lab-logo.png`}
            alt="Logo PrangArt Lab"
            className="h-16 sm:h-20 w-auto object-contain dark:invert drop-shadow-[0_2px_6px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
          />
          <img
            src={`${import.meta.env.BASE_URL}images/tajau-logo.png`}
            alt="Logo Tajau Cultural Archives"
            className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_2px_6px_rgba(24,21,18,0.14)] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
          />
        </div>
        <div className="space-y-1.5 text-center sm:text-left">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309] dark:text-[#E8C170]">
            Pengembang &amp; Penyelenggara Studio
          </div>
          <h2 className="font-display text-xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Dikembangkan oleh PrangArt Lab + Tajau Cultural Archives
          </h2>
          <p className="text-xs text-[#526075] dark:text-[#AEA598] leading-relaxed">
            Laras Etam dikembangkan oleh <strong>PrangArt Lab + Tajau Cultural Archives</strong>{' '}
            sebagai ruang kreasi dan pengarsipan digital partitur musik Nusantara serta modern
            dengan dukungan operasi luring penuh dan pencadangan mandiri ke Google Drive pengguna.
          </p>
        </div>
      </section>

      {/* Kredit Sistem Notasi Kridhamardawa */}
      <section className="rounded-2xl border border-[#18181B]/35 dark:border-[#E2A875]/35 bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
            Kredit Sistem &amp; Pengujian Font Kridhamardawa
          </h2>
          <button
            type="button"
            onClick={onOpenFontTest}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90 transition-opacity"
          >
            <FileType2 className="w-4 h-4" />
            <span>Buka Halaman Uji Karakter Font</span>
          </button>
        </div>
        <p className="font-semibold text-[#0F172A] dark:text-[#F3EFE8] leading-relaxed">
          {KRIDHAMARDAWA_CREDIT}
        </p>
        <p className="text-[#526075] dark:text-[#AEA598] leading-relaxed">
          Demi menjaga integritas tabel ligatur OpenType (<code>liga</code>, <code>clig</code>,{' '}
          <code>dlig</code>, <code>ss01</code>, <code>ss02</code>), aplikasi ini tidak
          menyertakan berkas font terkonversi yang rusak. Anda dapat mengunggah berkas{' '}
          <code>.ttf</code> resmi dari Karaton Ngayogyakarta Hadiningrat pada menu{' '}
          <strong>Pengaturan</strong> (melalui menu Profil di kanan atas) untuk disimpan langsung
          di IndexedDB perangkat Anda.
        </p>
        <div className="pt-2 border-t border-[#E2E6EE] dark:border-[#322D27] space-y-1">
          <h3 className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
            Kredit Mesin Audio &amp; Sampel Instrumen
          </h3>
          <p className="text-[#526075] dark:text-[#AEA598] leading-relaxed">
            Pemutaran audio partitur ekspresif ditenagai oleh mesin sintesis{' '}
            <strong>Tone.js (Web Audio API)</strong> dengan dukungan 20 profil timbre instrumen
            dunia dan Nusantara, serta sampel{' '}
            <strong>Salamander Grand Piano</strong> oleh Alexander Holm yang dilisensikan di
            bawah <strong>Creative Commons Attribution 3.0 (CC-BY 3.0)</strong>.
          </p>
        </div>
      </section>

      {/* Privasi & UU No. 27 Tahun 2022 */}
      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-3">
        <div className="flex items-center gap-2 font-display text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F3EFE8]">
          <ShieldCheck className="w-5 h-5 text-[#15803D] dark:text-[#7CC79A] shrink-0" />
          <span>Kebijakan Privasi &amp; Pelindungan Data Pribadi (UU No. 27 Tahun 2022)</span>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-[#526075] dark:text-[#AEA598] leading-relaxed">
          <li>
            <strong>Autentikasi Masuk Saja:</strong> Akun digunakan hanya untuk verifikasi identitas
            masuk. Aplikasi tidak membaca atau menulis kuota basis data server untuk data musik Anda.
          </li>
          <li>
            <strong>Penyimpanan Luring &amp; Google Drive Mandiri:</strong> Seluruh partitur
            disimpan langsung secara luring di IndexedDB perangkat Anda dan dicadangkan mandiri ke
            folder <strong>Laras Etam</strong> di Google Drive pribadi Anda sesuai pengaturan.
          </li>
          <li>
            <strong>Hak Portabilitas &amp; Penghapusan:</strong> Di halaman <strong>Profil &amp; Google Drive</strong>,
            Anda dapat mengunduh arsip JSON seluruh data lokal Anda atau menghapus akun serta
            membersihkan data lokal kapan saja.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] bg-white dark:bg-[#1A1815] p-5 sm:p-6 space-y-1.5">
        <h2 className="font-semibold text-sm text-[#0F172A] dark:text-[#F3EFE8]">
          Lisensi Kode Sumber
        </h2>
        <p className="text-[#526075] dark:text-[#AEA598] leading-relaxed">
          Kode sumber aplikasi Laras Etam dilisensikan di bawah lisensi MIT dan dikembangkan oleh
          PrangArt Lab + Tajau Cultural Archives. Kredit sistem notasi dan ketentuan penggunaan
          Font Kridhamardawa tetap tunduk pada ketentuan resmi Karaton Ngayogyakarta Hadiningrat.
        </p>
      </section>
    </main>
  );
}
