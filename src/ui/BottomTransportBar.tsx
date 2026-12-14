import {
  AlertCircle,
  Clock,
  Keyboard,
  Loader2,
  PanelLeft,
  PanelRight,
  Pause,
  Play,
  Repeat,
  Sliders,
  Square,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CellAddress, Score } from '../model/types';
import {
  resolveEffectiveSectionTimeSignature,
  resolveNotationContext,
} from '../model/notationContext';
import { formatTimeSignatureLabel } from '../model/timeSignature';
import { LoopMode } from '../playback/scheduler';
import { SampleBankStatusSnapshot } from '../audio/sampleBank';

interface BottomTransportBarProps {
  score: Score;
  tempo: number;
  isPlaying: boolean;
  isPaused: boolean;
  loopMode: LoopMode;
  countIn: boolean;
  metronome: boolean;
  masterVolume: number;
  peakDb: number;
  isClipping: boolean;
  playingAddress: CellAddress | null;
  activeCell: CellAddress;
  showVirtualKeyboard?: boolean;
  zoomPercent?: number;
  onChangeZoom?: (pct: number) => void;
  onFitWidth?: () => void;
  onChangeTempo: (bpm: number) => void;
  onTogglePlay: () => void;
  onStop: () => void;
  onChangeLoopMode: (mode: LoopMode) => void;
  onToggleCountIn: () => void;
  onToggleMetronome: () => void;
  onChangeMasterVolume: (vol: number) => void;
  onOpenMixer: () => void;
  onOpenBirama?: () => void;
  onOpenMobilePalette?: () => void;
  onOpenMobileInspector?: () => void;
  onToggleVirtualKeyboard?: () => void;
  sampleBankStatus?: SampleBankStatusSnapshot;
}

export function BottomTransportBar({
  score,
  tempo,
  isPlaying,
  isPaused,
  loopMode,
  countIn,
  metronome,
  masterVolume,
  peakDb,
  isClipping,
  playingAddress,
  activeCell,
  showVirtualKeyboard,
  zoomPercent,
  onChangeZoom,
  onFitWidth,
  onChangeTempo,
  onTogglePlay,
  onStop,
  onChangeLoopMode,
  onToggleCountIn,
  onToggleMetronome,
  onChangeMasterVolume,
  onOpenMixer,
  onOpenBirama,
  onOpenMobilePalette,
  onOpenMobileInspector,
  onToggleVirtualKeyboard,
  sampleBankStatus,
}: BottomTransportBarProps) {
  const posAddr = playingAddress ?? activeCell;
  const meterPct = Math.max(0, Math.min(100, ((peakDb + 60) / 60) * 100));
  const ctx = resolveNotationContext(score, posAddr.bagianIdx, posAddr.instrumenIdx);
  const effBirama = formatTimeSignatureLabel(
    resolveEffectiveSectionTimeSignature(score, score.bagian[posAddr.bagianIdx])
  );

  return (
    <div className="no-print pb-safe px-safe bg-white/95 dark:bg-[#1A1815]/95 backdrop-blur border-t border-[#E2E6EE] dark:border-[#322D27] shrink-0">
      <div className="min-h-[58px] px-3 md:px-6 py-2 flex items-center justify-between gap-3 overflow-x-auto text-xs">
        {/* Kontrol Putar Utama + Tombol Panel Sentuh (<lg) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Jeda pemutaran' : 'Putar partitur'}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-1.5 rounded-xl bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] font-semibold hover:opacity-90 whitespace-nowrap transition-opacity"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Jeda' : isPaused ? 'Lanjut' : 'Putar'}</span>
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label="Hentikan pemutaran"
            title="Hentikan"
            className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] transition-colors"
          >
            <Square className="w-4 h-4" />
          </button>

          {/* Akses cepat panel geser & tuts sentuh (<1024px) */}
          {onOpenMobilePalette && (
            <button
              type="button"
              onClick={onOpenMobilePalette}
              aria-label="Buka Palet Notasi"
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] font-medium whitespace-nowrap"
            >
              <PanelLeft className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
              <span>Palet</span>
            </button>
          )}

          {onToggleVirtualKeyboard && (
            <button
              type="button"
              onClick={onToggleVirtualKeyboard}
              aria-label="Buka Papan Nada Sentuh"
              className={`lg:hidden inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border font-medium whitespace-nowrap ${
                showVirtualKeyboard
                  ? 'bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] border-[#18181B] dark:border-[#E2A875]'
                  : 'border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D]'
              }`}
            >
              <Keyboard className="w-4 h-4" />
              <span>Tuts</span>
            </button>
          )}

          {onOpenMobileInspector && (
            <button
              type="button"
              onClick={onOpenMobileInspector}
              aria-label="Buka Inspektor"
              className="lg:hidden inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-xl border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] font-medium whitespace-nowrap"
            >
              <PanelRight className="w-4 h-4 text-[#18181B] dark:text-[#E2A875]" />
              <span>Inspektor</span>
            </button>
          )}

          <div
            title={ctx.isKepatihan ? 'Bagian · Gatra · Sabetan' : 'Bagian · Birama · Ketukan'}
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F5F7FA] dark:bg-[#25211D] text-[#526075] dark:text-[#AEA598] font-mono-tabular"
          >
            <span>B{posAddr.bagianIdx + 1}</span>
            <span aria-hidden="true">·</span>
            <span>
              {ctx.terms.unitNavPrefix}
              {posAddr.gatraIdx + 1}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {ctx.isKepatihan ? 'S' : 'K'}
              {posAddr.selIdx + 1}
            </span>
          </div>
        </div>

        {/* Pengatur Tempo, Birama, Ulang, Hitung Awal, Metronom */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenBirama && score.notasi !== 'kepatihan' && (ctx.features.showBiramaBarat || ctx.isBlendScore) && (
            <button
              type="button"
              onClick={onOpenBirama}
              title="Atur Tanda Birama Manual"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] hover:border-[#18181B] dark:hover:border-[#E2A875] font-mono-tabular whitespace-nowrap"
            >
              <Clock className="w-3.5 h-3.5 text-[#18181B] dark:text-[#E2A875]" />
              <span>{effBirama}</span>
            </button>
          )}

          <label className="inline-flex items-center gap-1.5">
            <span className="hidden sm:inline text-[11px] text-[#526075] dark:text-[#AEA598]">
              {ctx.isKepatihan ? 'Laju:' : 'Tempo:'}
            </span>
            {ctx.isKepatihan && score.tempoIstilah && (
              <span className="hidden md:inline text-[11px] font-medium text-[#18181B] dark:text-[#E2A875]">
                {score.tempoIstilah}
              </span>
            )}
            <input
              type="number"
              min={25}
              max={240}
              value={tempo}
              onChange={(e) =>
                onChangeTempo(Math.max(25, Math.min(240, Number(e.target.value) || 68)))
              }
              aria-label={ctx.isKepatihan ? 'Laju pemutaran' : 'Tempo BPM'}
              className="w-14 min-h-[36px] px-2 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] font-mono-tabular text-center"
            />
            {!ctx.isKepatihan && (
              <span className="text-[11px] text-[#526075] dark:text-[#AEA598]">BPM</span>
            )}
          </label>

          <label className="hidden md:inline-flex items-center gap-1.5">
            <Repeat className="w-3.5 h-3.5 text-[#526075] dark:text-[#AEA598]" />
            <select
              value={loopMode}
              onChange={(e) => onChangeLoopMode((e.target.value || 'none') as LoopMode)}
              aria-label="Mode Pengulangan"
              className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] text-xs"
            >
              <option value="">Tidak memilih</option>
              <option value="none">Sekali Jalan</option>
              <option value="score">Ulangi Partitur</option>
              <option value="section">Ulangi Bagian</option>
              <option value="gongan">Ulangi Gongan</option>
              <option value="selection">Ulangi Seleksi</option>
            </select>
          </label>

          <button
            type="button"
            onClick={onToggleCountIn}
            className={`hidden sm:inline-flex items-center min-h-[36px] px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap transition-colors ${
              countIn
                ? 'bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] border-[#18181B] dark:border-[#E2A875] font-semibold'
                : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]'
            }`}
          >
            Hitung Awal
          </button>

          <button
            type="button"
            onClick={onToggleMetronome}
            className={`inline-flex items-center min-h-[36px] px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap transition-colors ${
              metronome
                ? 'bg-[#18181B] dark:bg-[#E2A875] text-white dark:text-[#11100E] border-[#18181B] dark:border-[#E2A875] font-semibold'
                : 'border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875]'
            }`}
          >
            Ketuk
          </button>
        </div>

        {/* Volume Master, Peak Meter, Mixer */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-[#526075] dark:text-[#AEA598]" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={masterVolume}
              onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
              aria-label="Volume utama"
              className="w-20 accent-[#18181B] dark:accent-[#E2A875]"
            />
            <div
              title={`Peak level: ${peakDb.toFixed(1)} dBFS`}
              className="w-16 h-2 rounded-full bg-[#EEF1F6] dark:bg-[#25211D] overflow-hidden border border-[#E2E6EE] dark:border-[#322D27]"
            >
              <div
                className={`h-full transition-all duration-75 ${
                  isClipping ? 'bg-[#DC2626]' : 'bg-[#15803D]'
                }`}
                style={{ width: `${meterPct}%` }}
              />
            </div>
            <span
              className={`font-mono-tabular text-[11px] w-11 text-right ${
                isClipping ? 'text-[#DC2626] font-bold' : 'text-[#526075] dark:text-[#AEA598]'
              }`}
            >
              {peakDb > -59 ? `${peakDb.toFixed(0)}dB` : '-∞'}
            </span>
          </div>

          {sampleBankStatus &&
            (sampleBankStatus.loadingCount > 0 || sampleBankStatus.failedInstruments.length > 0) && (
            <div
              title={
                sampleBankStatus.message ??
                (sampleBankStatus.loadingCount > 0
                  ? 'Memuat sampel audio instrumen...'
                  : 'Sebagian sampel gagal dimuat.')
              }
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                sampleBankStatus.failedInstruments.length > 0
                  ? 'border-[#DC2626]/40 bg-[#DC2626]/10 text-[#DC2626] dark:text-[#F08A80]'
                  : 'border-[#B45309]/40 bg-[#B45309]/10 text-[#B45309] dark:text-[#E2A875]'
              }`}
            >
              {sampleBankStatus.loadingCount > 0 ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>Memuat sampel ({sampleBankStatus.loadingCount})...</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Sampel gagal ({sampleBankStatus.failedInstruments.length})</span>
                </>
              )}
            </div>
          )}

          {typeof zoomPercent === 'number' && onChangeZoom && (
            <div className="inline-flex items-center rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F5F7FA] dark:bg-[#25211D] overflow-hidden shrink-0">
              <button
                type="button"
                onClick={() => onChangeZoom(Math.max(35, zoomPercent - 10))}
                aria-label="Perkecil tampilan kertas"
                className="min-h-[36px] min-w-[34px] inline-flex items-center justify-center hover:bg-[#EEF1F6] dark:hover:bg-[#1A1815]"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => (onFitWidth ? onFitWidth() : onChangeZoom(100))}
                title="Pas Lebar Layar"
                className="min-h-[36px] px-2 text-[11px] font-mono-tabular font-semibold border-x border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#1A1815]"
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                onClick={() => onChangeZoom(Math.min(200, zoomPercent + 10))}
                aria-label="Perbesar tampilan kertas"
                className="min-h-[36px] min-w-[34px] inline-flex items-center justify-center hover:bg-[#EEF1F6] dark:hover:bg-[#1A1815]"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenMixer}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:border-[#18181B] dark:hover:border-[#E2A875] font-medium whitespace-nowrap transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Mixer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
