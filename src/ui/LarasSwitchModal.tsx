import { AlertTriangle } from 'lucide-react';

interface LarasSwitchModalProps {
  disallowedNotes: Array<{ derajat: 4 | 7 }>;
  onReplaceNearest: () => void;
  onKeepMarkedRed: () => void;
  onCancel: () => void;
}

export function LarasSwitchModal({
  disallowedNotes,
  onReplaceNearest,
  onKeepMarkedRed,
  onCancel,
}: LarasSwitchModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Pengubahan Laras ke Sléndro"
      className="no-print fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DDD5C8] dark:border-[#3A342C] bg-white dark:bg-[#1E1A16] p-5 shadow-2xl space-y-4 text-xs">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#8A5A00] dark:text-[#F0C070] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold">
              Ditemukan Nada 4 atau 7 Saat Beralih ke Sléndro
            </h2>
            <p className="text-[#6B6257] dark:text-[#B5AB9C] leading-relaxed">
              Laras Sléndro hanya mengenal nada <strong>1, 2, 3, 5, 6</strong>. Ditemukan{' '}
              <strong>{disallowedNotes.length}</strong> sel bernada 4 atau 7 pada partitur ini.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onReplaceNearest}
            className="w-full py-2.5 px-3 rounded-lg bg-[#7A4A2B] dark:bg-[#E2A875] text-white dark:text-[#15120F] font-semibold text-left"
          >
            <div>Ganti Otomatis ke Nada Sléndro Terdekat</div>
            <div className="text-[10px] opacity-85 font-normal">
              Nada 4 → 3, Nada 7 → 1 (oktaf menyesuaikan)
            </div>
          </button>

          <button
            type="button"
            onClick={onKeepMarkedRed}
            className="w-full py-2.5 px-3 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] hover:border-[#7A4A2B] text-left font-medium"
          >
            <div>Pertahankan &amp; Tandai Merah</div>
            <div className="text-[10px] text-[#6B6257] dark:text-[#B5AB9C] font-normal">
              Nada 4 dan 7 tetap ada dan ditandai merah agar dapat Anda sunting manual
            </div>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2 rounded-lg border border-[#DDD5C8] dark:border-[#3A342C] text-center"
          >
            Batalkan Pengubahan Laras
          </button>
        </div>
      </div>
    </div>
  );
}
