import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { LayerNumber, NotationMode, Score, ValidationIssue } from '../model/types';

interface StatusBarProps {
  score: Score;
  activeInputMode: NotationMode;
  activeLayer: LayerNumber;
  saveStatusText: string;
  issues: ValidationIssue[];
  onClickIssues: () => void;
}

export function StatusBar({
  score,
  activeInputMode,
  activeLayer,
  saveStatusText,
  issues,
  onClickIssues,
}: StatusBarProps) {
  const totalGatra = score.bagian.reduce(
    (sum, b) => sum + (b.instrumen[0]?.gatra.length ?? 0),
    0
  );
  const errorsCount = issues.filter((i) => i.tingkat === 'galat').length;

  return (
    <footer className="no-print h-7 bg-[#EEF1F6] dark:bg-[#27221C] border-t border-[#E2E6EE] dark:border-[#3A342C] px-3 md:px-5 flex items-center justify-between gap-3 text-[11px] text-[#526075] dark:text-[#B5AB9C] shrink-0 overflow-x-auto">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <span>
          Laras:{' '}
          <strong className="text-[#0F172A] dark:text-[#F3EFE8]">
            {score.laras === 'slendro' ? 'Sléndro' : 'Pélog'}
          </strong>
        </span>
        <span>•</span>
        <span>
          Pathet: <strong className="capitalize text-[#0F172A] dark:text-[#F3EFE8]">{score.pathet}</strong>
        </span>
        <span>•</span>
        <span>
          Irama: <strong className="capitalize text-[#0F172A] dark:text-[#F3EFE8]">{score.irama || 'Baku'}</strong>
        </span>
        <span className="hidden sm:inline">•</span>
        <span className="hidden sm:inline font-mono-tabular">{score.tempo} BPM</span>
        <span className="hidden md:inline">•</span>
        <span className="hidden md:inline">
          Input: {activeInputMode === 'kepatihan' ? 'Kepatihan' : 'Angka'} (L{activeLayer})
        </span>
        <span className="hidden lg:inline">•</span>
        <span className="hidden lg:inline font-mono-tabular">{totalGatra} Gatra</span>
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
