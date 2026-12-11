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
    <footer className="no-print h-7 bg-[#EEF1F6] dark:bg-[#27221C] border-t border-[#E2E6EE] dark:border-[#3A342C] px-3 md:px-5 flex items-center justify-between gap-3 text-[11px] text-[#526075] dark:text-[#B5AB9C] shrink-0 overflow-x-auto">
      <div className="flex items-center gap-2.5 whitespace-nowrap">
        {ctx.scoreMode === 'kepatihan' && (
          <>
            <span>
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">Kepatihan</strong>
            </span>
            <span>•</span>
            <span>
              Laras:{' '}
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">
                {formatScoreLarasPathetLabel(score)}
              </strong>
            </span>
            {score.irama && (
              <>
                <span>•</span>
                <span>
                  Irama: <strong className="text-[#0F172A] dark:text-[#F3EFE8]">{score.irama}</strong>
                </span>
              </>
            )}
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">
              {score.tempoIstilah ? score.tempoIstilah : `${score.tempo} BPM`}
            </span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">Input (L{activeLayer})</span>
            <span className="hidden lg:inline">•</span>
            <span className="hidden lg:inline font-mono-tabular">{totalUnits} Gatra</span>
          </>
        )}

        {ctx.scoreMode === 'angka' && (
          <>
            <span>
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">Not Angka</strong>
            </span>
            <span>•</span>
            <span>
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">
                {formatKeySignatureLabel(score)}
              </strong>
            </span>
            <span>•</span>
            <span>{sistemAngkaLabel}</span>
            <span>•</span>
            <span className="font-mono-tabular font-semibold text-[#0F172A] dark:text-[#F3EFE8]">
              {effTimeSig}
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline font-mono-tabular">{score.tempo} BPM</span>
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">Input (L{activeLayer})</span>
            <span className="hidden lg:inline">•</span>
            <span className="hidden lg:inline font-mono-tabular">{totalUnits} Birama</span>
          </>
        )}

        {ctx.scoreMode === 'blend' && (
          <>
            <span>
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">Blend</strong>
            </span>
            <span>•</span>
            <span>
              Bag. {activeSectionIdx + 1}:{' '}
              <strong className="text-[#0F172A] dark:text-[#F3EFE8]">
                {ctx.isKepatihan ? 'Kepatihan' : 'Not Angka'}
              </strong>
            </span>
            <span>•</span>
            {ctx.isKepatihan ? (
              <span>{formatScoreLarasPathetLabel(score)}</span>
            ) : (
              <span>
                {formatKeySignatureLabel(score)} · {effTimeSig}
              </span>
            )}
            <span className="hidden md:inline">•</span>
            <span className="hidden md:inline">
              Input: {activeInputMode === 'kepatihan' ? 'Kepatihan' : 'Angka'} (L{activeLayer})
            </span>
            <span className="hidden lg:inline">•</span>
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
              <span>{issues.length} Isu Validasi</span>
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
