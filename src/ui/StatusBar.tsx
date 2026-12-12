import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { LayerNumber, NotationMode, Score, ValidationIssue } from '../model/types';
import {
  formatScoreLarasPathetLabel,
  resolveNotationContext,
  resolveSectionNotation,
  SISTEM_NADA_ANGKA_LABELS,
} from '../model/notationContext';
import { formatTimeSignatureLabel, resolveEffectiveTimeSignature } from '../model/timeSignature';
import { formatKeySignatureLabel } from '../notasi/teoriAngka';

interface StatusBarProps {
  score: Score;
  activeSectionIdx?: number;
  activeInputMode: NotationMode;
  activeLayer: LayerNumber;
  saveStatusText: string;
  issues: ValidationIssue[];
  onClickIssues: () => void;
}

export function StatusBar({
  score,
  activeSectionIdx = 0,
  activeInputMode,
  activeLayer,
  saveStatusText,
  issues,
  onClickIssues,
}: StatusBarProps) {
  const ctx = resolveNotationContext(score, activeSectionIdx);
  const totalUnits = score.bagian.reduce(
    (sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0),
    0
  );
  const kepCount = score.bagian
    .filter((b) => resolveSectionNotation(score, b) !== 'angka')
    .reduce((sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0), 0);
  const angCount = score.bagian
    .filter((b) => resolveSectionNotation(score, b) === 'angka')
    .reduce((sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0), 0);
  const errorsCount = issues.filter((i) => i.tingkat === 'galat').length;

  const effTimeSig = formatTimeSignatureLabel(resolveEffectiveTimeSignature(score));
  const sistemAngkaLabel =
    (score.sistemNada && SISTEM_NADA_ANGKA_LABELS[score.sistemNada]) || 'Diatonik Mayor';

  return (
    <footer className="no-print h-7 bg-[#F5F7FA] dark:bg-[#211D19] border-t border-[#E2E6EE] dark:border-[#322D27] px-3 md:px-6 flex items-center justify-between gap-3 text-[11px] text-[#526075] dark:text-[#AEA598] shrink-0 overflow-x-auto">
      <div className="flex items-center gap-2 whitespace-nowrap">
        {ctx.scoreMode === 'kepatihan' && (
          <>
            <span className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">Kepatihan</span>
            <span aria-hidden="true">·</span>
            <span>{formatScoreLarasPathetLabel(score)}</span>
            {score.irama && (
              <>
                <span aria-hidden="true">·</span>
                <span>Irama {score.irama}</span>
              </>
            )}
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono-tabular">
              {score.tempoIstilah ? score.tempoIstilah : `${score.tempo} BPM`}
            </span>
            <span aria-hidden="true" className="hidden md:inline">·</span>
            <span className="hidden md:inline">Lapisan L{activeLayer}</span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <span className="hidden lg:inline font-mono-tabular">{totalUnits} Gatra</span>
          </>
        )}

        {ctx.scoreMode === 'angka' && (
          <>
            <span className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">Not Angka</span>
            <span aria-hidden="true">·</span>
            <span>{formatKeySignatureLabel(score)}</span>
            <span aria-hidden="true">·</span>
            <span>{sistemAngkaLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-medium text-[#0F172A] dark:text-[#F3EFE8]">
              {effTimeSig}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono-tabular">{score.tempo} BPM</span>
            <span aria-hidden="true" className="hidden md:inline">·</span>
            <span className="hidden md:inline">Lapisan L{activeLayer}</span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <span className="hidden lg:inline font-mono-tabular">{totalUnits} Birama</span>
          </>
        )}

        {ctx.scoreMode === 'blend' && (
          <>
            <span className="font-semibold text-[#0F172A] dark:text-[#F3EFE8]">Blend</span>
            <span aria-hidden="true">·</span>
            <span>
              Bagian {activeSectionIdx + 1}:{' '}
              <span className="font-medium text-[#0F172A] dark:text-[#F3EFE8]">
                {ctx.isKepatihan ? 'Kepatihan' : 'Not Angka'}
              </span>
            </span>
            <span aria-hidden="true">·</span>
            {ctx.isKepatihan ? (
              <span>{formatScoreLarasPathetLabel(score)}</span>
            ) : (
              <span className="font-mono-tabular">
                {formatKeySignatureLabel(score)} · {effTimeSig}
              </span>
            )}
            <span aria-hidden="true" className="hidden md:inline">·</span>
            <span className="hidden md:inline">
              Input {activeInputMode === 'kepatihan' ? 'Kepatihan' : 'Angka'} (L{activeLayer})
            </span>
            <span aria-hidden="true" className="hidden lg:inline">·</span>
            <span className="hidden lg:inline font-mono-tabular">
              {kepCount}G / {angCount}B
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 whitespace-nowrap">
        <span>{saveStatusText}</span>
        <button
          type="button"
          onClick={onClickIssues}
          className={`inline-flex items-center gap-1 font-medium ${
            errorsCount > 0
              ? 'text-[#DC2626] dark:text-[#F08A80]'
              : issues.length > 0
              ? 'text-[#B45309] dark:text-[#F0C070]'
              : 'text-[#15803D] dark:text-[#7CC79A]'
          }`}
        >
          {issues.length > 0 ? (
            <>
              <AlertTriangle className="w-3 h-3" />
              <span className="font-mono-tabular">{issues.length} Isu Validasi</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3 h-3" />
              <span>Valid</span>
            </>
          )}
        </button>
      </div>
    </footer>
  );
}
