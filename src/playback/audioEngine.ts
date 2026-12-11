import {
  CellAddress,
  InstrumentType,
  MixerChannelState,
  MixerStateMap,
  TuningMap,
} from '../model/types';
import { getInstrumentCatalogEntry } from '../notasi/midiInstruments';
import { DEFAULT_TUNING } from '../notasi/tuning';
import { PlaybackEvent, PlaybackPlan } from './scheduler';
import { sharedWebMidiOutput } from './webMidiOutput';
import { ArticulationType, universalAudioEngine } from '../audio/AudioEngine';
import { resolveCatalogInstrument } from '../audio/instrumentCatalog';

export const DEFAULT_CHANNEL_CONFIG: MixerChannelState = {
  volume: 0.82,
  pan: 0,
  mute: false,
  solo: false,
  reverbSend: 0.16,
  soundProfile: 'sintesis',
};

export const DEFAULT_MIXER_STATE: MixerStateMap = {
  balungan: { volume: 0.88, pan: -0.15, mute: false, solo: false, reverbSend: 0.16, soundProfile: 'sintesis' },
  bonangan: { volume: 0.8, pan: 0.2, mute: false, solo: false, reverbSend: 0.16, soundProfile: 'sintesis' },
  gambangan: { volume: 0.72, pan: -0.35, mute: false, solo: false, reverbSend: 0.14, soundProfile: 'sintesis' },
  gendheran: { volume: 0.78, pan: 0.3, mute: false, solo: false, reverbSend: 0.18, soundProfile: 'sintesis' },
  sitheran: { volume: 0.7, pan: 0.4, mute: false, solo: false, reverbSend: 0.18, soundProfile: 'sintesis' },
  rebaban: { volume: 0.76, pan: -0.25, mute: false, solo: false, reverbSend: 0.2, soundProfile: 'sintesis' },
  kendhangan: { volume: 0.85, pan: 0, mute: false, solo: false, reverbSend: 0.12, soundProfile: 'sintesis' },
  vokal: { volume: 0.65, pan: 0, mute: false, solo: false, reverbSend: 0.2, soundProfile: 'sintesis' },
};

export function getMixerChannelState(
  mixer: MixerStateMap,
  inst: InstrumentType | string
): MixerChannelState {
  return mixer[inst] ?? DEFAULT_CHANNEL_CONFIG;
}

export interface PlaybackCallbacks {
  onActiveEvent?: (addr: CellAddress | null) => void;
  onProgress?: (currentSec: number, totalSec: number, peakDb: number, clipping: boolean) => void;
  onEnded?: () => void;
}

export interface StartPlaybackOptions {
  loop?: boolean;
  tuning?: TuningMap;
  resumeFromOffsetSec?: number;
  callbacks?: PlaybackCallbacks;
}

function createPendopoImpulseResponse(ctx: BaseAudioContext): AudioBuffer {
  const duration = 1.3;
  const length = Math.floor(ctx.sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      const decay = Math.pow(1 - i / length, 2.8);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  return impulse;
}

export class GamelanAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private mixer: MixerStateMap = JSON.parse(JSON.stringify(DEFAULT_MIXER_STATE)) as MixerStateMap;
  private masterVolume = 0.85;
  private tuning: TuningMap = DEFAULT_TUNING;
  private customSamples = new Map<string, AudioBuffer>();
  private webMidiOutEnabled = false;

  private activeVoices = new Map<
    string,
    { stopAt: (time: number, fadeSec: number) => void }
  >();
  private gongStoppers: Array<(time: number, fadeSec: number) => void> = [];

  private schedulerTimer: number | null = null;
  private pendingUiTimers = new Set<number>();
  private plan: PlaybackPlan | null = null;
  private nextEventIdx = 0;
  private startCtxTime = 0;
  private pausedOffsetSec = 0;
  private isPausedFlag = false;
  private isRunning = false;
  private loopFlag = false;
  private callbacks: PlaybackCallbacks = {};
  private timeData = new Float32Array(256);

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      comp.attack.value = 0.01;
      comp.release.value = 0.25;

      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -1.1;
      limiter.ratio.value = 20;
      limiter.knee.value = 0;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.1;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 1;
      this.wetBus = this.ctx.createGain();
      this.wetBus.gain.value = 1;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.85;
      const convolver = this.ctx.createConvolver();
      convolver.buffer = createPendopoImpulseResponse(this.ctx);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;

      this.masterGain.connect(comp);
      comp.connect(limiter);
      limiter.connect(dryGain);
      dryGain.connect(this.analyser);

      this.wetBus.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
      universalAudioEngine.attachHostAudio(this.ctx, this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.masterVolume, this.ctx.currentTime, 0.02);
    }
  }

  public setMixerState(mixer: MixerStateMap): void {
    this.mixer = mixer;
  }

  public setTuning(tuning: TuningMap): void {
    this.tuning = tuning;
  }

  public setWebMidiOutEnabled(enabled: boolean): void {
    this.webMidiOutEnabled = enabled;
  }

  public getPausedState(): { isPaused: boolean; offsetSec: number } {
    return { isPaused: this.isPausedFlag, offsetSec: this.pausedOffsetSec };
  }

  public async uploadCustomSample(inst: InstrumentType | string, file: File): Promise<void> {
    const ctx = this.ensureContext();
    const buf = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf);
    this.customSamples.set(inst, decoded);
  }

  public removeCustomSample(inst: InstrumentType | string): void {
    this.customSamples.delete(inst);
  }

  public hasCustomSample(inst: InstrumentType | string): boolean {
    return this.customSamples.has(inst);
  }

  public previewSingleNote(
    freqHz: number,
    mods: string[] = [],
    instrument: InstrumentType = 'balungan',
    catalogInstrumentId?: string,
    articulation: ArticulationType = 'normal'
  ): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;
    const cat = getInstrumentCatalogEntry(instrument);
    const now = ctx.currentTime + 0.01;
    const ev: PlaybackEvent = {
      startTimeSec: 0,
      durationSec: 0.7,
      frequencyHz: freqHz,
      instrument,
      catalogInstrumentId: catalogInstrumentId ?? resolveCatalogInstrument(instrument)?.id,
      timbreFamily: cat.timbreFamily,
      gmProgram: cat.gmProgram,
      isPercussion: cat.isPercussion,
      percussionMidiNote: cat.percussionMidiNote,
      isGong: mods.includes('G') || mods.includes('S0') || mods.includes('S9') || mods.includes('SG'),
      isKenong: mods.includes('N') || mods.includes('SJ'),
      isKempul: mods.includes('P'),
      isKethuk: mods.includes('='),
      articulation,
    };
    this.triggerEvent(ctx, this.masterGain, ev, now, this.wetBus ?? undefined);
    if (this.webMidiOutEnabled) {
      sharedWebMidiOutput.sendEvent({
        channel: cat.midiChannel ?? 0,
        gmProgram: cat.gmProgram,
        isPercussion: cat.isPercussion,
        freqHz,
        durationSec: 0.5,
        percussionNote: cat.percussionMidiNote,
      });
    }
  }

  public start(plan: PlaybackPlan, opts: StartPlaybackOptions = {}): void {
    this.clearTimerOnly();
    const ctx = this.ensureContext();
    this.plan = plan;
    this.loopFlag = Boolean(opts.loop);
    if (opts.tuning) this.tuning = opts.tuning;
    this.callbacks = opts.callbacks ?? {};
    const offset = opts.resumeFromOffsetSec ?? 0;
    this.isPausedFlag = false;
    this.isRunning = true;

    this.nextEventIdx = plan.events.findIndex((e) => e.startTimeSec >= offset);
    if (this.nextEventIdx < 0) this.nextEventIdx = 0;
    this.startCtxTime = ctx.currentTime - offset;

    this.schedulerTimer = window.setInterval(() => this.tick(), 25);
  }

  public pause(): void {
    if (!this.isRunning || !this.ctx) return;
    this.pausedOffsetSec = Math.max(0, this.ctx.currentTime - this.startCtxTime);
    this.isPausedFlag = true;
    this.isRunning = false;
    this.clearTimerOnly();
    this.fadeAllActive(0.05);
  }

  public stop(): void {
    this.isRunning = false;
    this.isPausedFlag = false;
    this.pausedOffsetSec = 0;
    this.clearTimerOnly();
    this.fadeAllActive(0.2);
    this.callbacks.onActiveEvent?.(null);
  }

  private clearTimerOnly(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.pendingUiTimers.forEach((id) => window.clearTimeout(id));
    this.pendingUiTimers.clear();
  }

  private fadeAllActive(fadeSec: number): void {
    universalAudioEngine.releaseAllActive();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.activeVoices.forEach((v) => v.stopAt(now, fadeSec));
    this.activeVoices.clear();
    this.gongStoppers.forEach((fn) => fn(now, fadeSec));
    this.gongStoppers = [];
  }

  private tick(): void {
    if (!this.isRunning || !this.ctx || !this.masterGain || !this.plan) return;
    const now = this.ctx.currentTime;
    const elapsed = now - this.startCtxTime;
    const lookaheadEnd = elapsed + 0.1;

    while (
      this.nextEventIdx < this.plan.events.length &&
      this.plan.events[this.nextEventIdx].startTimeSec <= lookaheadEnd
    ) {
      const ev = this.plan.events[this.nextEventIdx];
      const scheduledTime = this.startCtxTime + ev.startTimeSec;
      this.triggerEvent(
        this.ctx,
        this.masterGain,
        ev,
        Math.max(now, scheduledTime),
        this.wetBus ?? undefined
      );

      if (this.webMidiOutEnabled && !ev.isMetronome) {
        const delayMs = Math.max(0, (scheduledTime - now) * 1000);
        const timerId = window.setTimeout(() => {
          this.pendingUiTimers.delete(timerId);
          if (this.isRunning) {
            sharedWebMidiOutput.sendEvent({
              channel: ev.midiChannel ?? 0,
              gmProgram: ev.gmProgram ?? 11,
              isPercussion: Boolean(ev.isPercussion),
              freqHz: ev.frequencyHz,
              durationSec: ev.durationSec,
              percussionNote: ev.percussionMidiNote,
            });
          }
        }, delayMs);
        this.pendingUiTimers.add(timerId);
      }

      if (ev.address) {
        const delayMs = Math.max(0, (scheduledTime - now) * 1000);
        const addr = ev.address;
        const timerId = window.setTimeout(() => {
          this.pendingUiTimers.delete(timerId);
          if (this.isRunning) this.callbacks.onActiveEvent?.(addr);
        }, delayMs);
        this.pendingUiTimers.add(timerId);
      }

      this.nextEventIdx += 1;
    }

    let peak = 0;
    if (this.analyser) {
      this.analyser.getFloatTimeDomainData(this.timeData);
      for (let i = 0; i < this.timeData.length; i += 1) {
        const a = Math.abs(this.timeData[i]);
        if (a > peak) peak = a;
      }
    }
    const peakDb = peak > 0.0001 ? 20 * Math.log10(peak) : -60;
    this.callbacks.onProgress?.(
      Math.min(elapsed, this.plan.totalDurationSec),
      this.plan.totalDurationSec,
      peakDb,
      peakDb > -1.0
    );

    if (elapsed >= this.plan.totalDurationSec) {
      if (this.loopFlag) {
        this.nextEventIdx = 0;
        this.startCtxTime = now;
      } else {
        this.stop();
        this.callbacks.onEnded?.();
      }
    }
  }

  private triggerEvent(
    ctx: BaseAudioContext,
    destination: AudioNode,
    ev: PlaybackEvent,
    startTime: number,
    wetDestination?: AudioNode,
    offlineTrackMap?: Map<string, { stopAt: (t: number, f: number) => void }>,
    offlineGongs?: Array<(t: number, f: number) => void>
  ): void {
    const anySolo = Object.values(this.mixer).some((ch) => ch?.solo);
    const ch = getMixerChannelState(this.mixer, ev.instrument);
    if (!ev.isMetronome && (ch.mute || (anySolo && !ch.solo))) {
      return;
    }

    const trackGain = ctx.createGain();
    trackGain.gain.value = ev.isMetronome
      ? ev.metronomeAccent === 'strong'
        ? 0.45
        : ev.metronomeAccent === 'medium'
        ? 0.34
        : 0.22
      : Math.max(0.05, Math.min(1.5, ch.volume * (ev.gainMultiplier ?? 1)));

    const panner = ctx.createStereoPanner();
    panner.pan.value = ev.isMetronome ? 0 : ch.pan;
    trackGain.connect(panner);
    panner.connect(destination);

    if (!ev.isMetronome && wetDestination && (ch.reverbSend ?? 0) > 0.005) {
      const sendGain = ctx.createGain();
      sendGain.gain.value = Math.max(0, Math.min(1, ch.reverbSend * this.masterVolume));
      panner.connect(sendGain);
      sendGain.connect(wetDestination);
    }

    const family = ev.timbreFamily ?? getInstrumentCatalogEntry(ev.instrument).timbreFamily;
    const needsChoke =
      !ev.isMetronome &&
      (family === 'bronze_bilah' ||
        family === 'bali_bronze_shimmer' ||
        family === 'bronze_pencon' ||
        family === 'wood_mallet');

    const voiceMap = offlineTrackMap ?? this.activeVoices;
    const gongList = offlineGongs ?? this.gongStoppers;

    if (needsChoke && voiceMap.has(ev.instrument)) {
      voiceMap.get(ev.instrument)!.stopAt(startTime, 0.04);
    }

    if (ev.isSuwuk) {
      gongList.forEach((fn) => fn(startTime, 0.2));
      gongList.length = 0;
    }

    if (ev.isMetronome) {
      this.playTone(ctx, trackGain, ev.frequencyHz, startTime, 0.07, 'triangle', 0.25);
      return;
    }

    // Sampel kustom per instrumen jika diunggah
    const customBuf = this.customSamples.get(ev.instrument);
    if (customBuf) {
      const src = ctx.createBufferSource();
      src.buffer = customBuf;
      src.playbackRate.value = Math.max(0.25, Math.min(4, ev.frequencyHz / 261.63));
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(0.9, startTime + 0.008);
      src.connect(env);
      env.connect(trackGain);
      src.start(startTime);
      const stopAt = (t: number, fade: number) => {
        try {
          env.gain.cancelScheduledValues(t);
          env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
          env.gain.exponentialRampToValueAtTime(0.0001, t + fade);
          src.stop(t + fade + 0.01);
        } catch {
          // Abaikan
        }
      };
      if (needsChoke) voiceMap.set(ev.instrument, { stopAt });
      return;
    }

    // Perkusi & Kendhang Nusantara
    if (
      ev.isPercussion ||
      family.startsWith('percussion_') ||
      ev.instrument === 'kendhangan'
    ) {
      const kode = (ev.kendhangKode ?? 'dhah').toLowerCase();
      const isMetallic = family === 'percussion_metallic' || kode.includes('kecrek') || kode.includes('ceng');
      const isLow =
        family === 'percussion_membrane_low' ||
        kode.includes('dhah') ||
        kode.includes('dhang') ||
        kode.includes('thung') ||
        kode.includes('dlong');
      const baseF = isMetallic ? 680 : isLow ? 86 : kode.includes('tak') || kode.includes('ket') ? 320 : 175;
      const dur = isMetallic ? 0.12 : isLow ? 0.44 : 0.16;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = isMetallic ? 'square' : isLow ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(baseF * 1.45, startTime);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.72, startTime + dur * 0.6);
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(isMetallic ? 0.25 : 0.55, startTime + 0.005);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
      osc.connect(env);
      env.connect(trackGain);
      osc.start(startTime);
      osc.stop(startTime + dur + 0.02);
      return;
    }

    // Live playback & preview menggunakan Tone.js UniversalScoreAudioEngine (20 TimbreProfile + Sampler + Expression)
    const isLiveSession = !offlineTrackMap && typeof window !== 'undefined';
    const targetCatalogId = ev.catalogInstrumentId ?? resolveCatalogInstrument(ev.instrument)?.id;
    if (isLiveSession && targetCatalogId) {
      const vel = Math.max(0.08, Math.min(1.0, ch.volume * (ev.gainMultiplier ?? 1) * 0.78));
      const freqs = ev.kempyungFreqHz ? [ev.frequencyHz, ev.kempyungFreqHz] : [ev.frequencyHz];
      freqs.forEach((f, idx) => {
        universalAudioEngine.triggerAtContextTime({
          instrumentId: targetCatalogId,
          frequencyHz: f,
          durationSec: ev.durationSec,
          startTimeCtx: startTime,
          velocity: idx === 0 ? vel : vel * 0.75,
          dynamic: ev.dynamic,
          articulation: ev.articulation,
          slideFromFreqHz: idx === 0 ? ev.slideFromFreqHz : undefined,
          slideDurationSec: ev.slideDurationSec,
          crescendoToVelocity: ev.crescendoToVelocity,
          trillIntervalSemitones: ev.trillIntervalSemitones,
          pan: ch.pan,
          reverbSend: ch.reverbSend,
          isGong: idx === 0 ? ev.isGong : false,
          isKenong: idx === 0 ? ev.isKenong : false,
          isKempul: idx === 0 ? ev.isKempul : false,
          isKethuk: idx === 0 ? ev.isKethuk : false,
          gregelDepthCents: ev.gregelDepthCents,
          gregelRateHz: ev.gregelRateHz,
        });
      });
      return;
    }

    // Fallback sintesis WebAudio (untuk renderPlanOffline WAV export)
    const freqs = ev.kempyungFreqHz ? [ev.frequencyHz, ev.kempyungFreqHz] : [ev.frequencyHz];
    const isBowedOrWind =
      family === 'bowed_string' ||
      family === 'wind_flute' ||
      family === 'wind_reed' ||
      family === 'vocal_choir';
    const isBaliShimmer = family === 'bali_bronze_shimmer';

    const oscType: OscillatorType =
      ev.articulation === 'pizzicato'
        ? 'triangle'
        : family === 'wood_mallet' || family === 'keyboard_piano'
        ? 'triangle'
        : family === 'bowed_string' || family === 'wind_reed' || family === 'acoustic_bass'
        ? 'sawtooth'
        : 'sine';

    let decayDur =
      family === 'wood_mallet'
        ? 0.42
        : isBowedOrWind
        ? ev.durationSec
        : family === 'plucked_oud' || family === 'plucked_sampeq' || family === 'plucked_string'
        ? 0.9
        : Math.max(0.85, ev.durationSec * 1.5);

    let ampScale = 1.0;
    if (ev.articulation === 'staccato') decayDur = Math.max(0.05, ev.durationSec * 0.4);
    else if (ev.articulation === 'staccatissimo') decayDur = Math.max(0.03, ev.durationSec * 0.2);
    else if (ev.articulation === 'muted_pitet') decayDur = Math.min(0.16, ev.durationSec * 0.35);
    else if (ev.articulation === 'pizzicato') decayDur = Math.min(ev.durationSec, 0.35);
    else if (ev.articulation === 'accent') ampScale = 1.3;
    else if (ev.articulation === 'marcato') {
      ampScale = 1.4;
      decayDur = Math.max(0.1, ev.durationSec * 0.65);
    } else if (ev.articulation === 'sforzando') {
      ampScale = 1.45;
    }

    const stoppers: Array<(t: number, fade: number) => void> = [];
    freqs.forEach((f) => {
      const st = this.playMetallicTone(
        ctx,
        trackGain,
        f,
        startTime,
        decayDur,
        oscType,
        (ev.kempyungFreqHz ? 0.24 : 0.34) * ampScale,
        isBowedOrWind && ev.articulation !== 'pizzicato',
        isBaliShimmer,
        ev.gregelDepthCents,
        ev.gregelRateHz
      );
      stoppers.push(st);
    });

    if (needsChoke) {
      voiceMap.set(ev.instrument, {
        stopAt: (t, fade) => stoppers.forEach((fn) => fn(t, fade)),
      });
    }

    if (ev.isGong) {
      const gSt = this.playMetallicTone(
        ctx,
        trackGain,
        ev.frequencyHz / 4,
        startTime,
        4.2,
        'sine',
        0.48,
        false,
        false
      );
      gongList.push(gSt);
    }
    if (ev.isKenong) {
      this.playMetallicTone(ctx, trackGain, ev.frequencyHz, startTime, 2.6, 'sine', 0.36, false, false);
    }
    if (ev.isKempul) {
      this.playMetallicTone(ctx, trackGain, ev.frequencyHz / 2, startTime, 2.2, 'sine', 0.36, false, false);
    }
    if (ev.isKethuk) {
      this.playMetallicTone(ctx, trackGain, ev.frequencyHz * 1.12, startTime, 0.22, 'triangle', 0.3, false, false);
    }
  }

  private playTone(
    ctx: BaseAudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    dur: number,
    type: OscillatorType,
    amp: number
  ): void {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    osc.connect(env);
    env.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  private playMetallicTone(
    ctx: BaseAudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    dur: number,
    type: OscillatorType,
    amp: number,
    isSustained: boolean,
    isBaliShimmer = false,
    gregelDepthCents?: number,
    gregelRateHz?: number
  ): (t: number, fade: number) => void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    osc1.type = type;
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    // Efek ombak ~6.5 Hz untuk Gamelan Bali atau overtone metalik untuk Jawa
    osc2.frequency.setValueAtTime(
      isBaliShimmer ? freq + 6.5 : isSustained ? freq * 2 : freq * 2.756,
      startTime
    );

    if (gregelDepthCents && gregelDepthCents > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = gregelRateHz ?? 6.5;
      lfoGain.gain.value = (freq * gregelDepthCents) / 1200;
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfo.start(startTime);
      lfo.stop(startTime + dur + 0.05);
    }

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = isBaliShimmer ? 0.55 : isSustained ? 0.16 : 0.22;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isSustained ? 1750 : 3400;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.008);
    if (isSustained) {
      env.gain.setValueAtTime(amp, startTime + Math.max(0.05, dur - 0.08));
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    } else {
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
    }

    osc1.connect(filter);
    osc2.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + dur + 0.05);
    osc2.stop(startTime + dur + 0.05);

    return (t: number, fade: number) => {
      try {
        env.gain.cancelScheduledValues(t);
        env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
        env.gain.exponentialRampToValueAtTime(0.0001, t + fade);
        osc1.stop(t + fade + 0.02);
        osc2.stop(t + fade + 0.02);
      } catch {
        // Abaikan bila sudah berhenti
      }
    };
  }

  public async renderPlanOffline(
    plan: PlaybackPlan,
    sampleRate: 44100 | 48000,
    mixerOverride?: MixerStateMap
  ): Promise<AudioBuffer> {
    const prevMixer = this.mixer;
    if (mixerOverride) this.mixer = mixerOverride;

    const totalDur = Math.max(0.5, plan.totalDurationSec);
    const frameCount = Math.ceil(totalDur * sampleRate);
    const offline = new OfflineAudioContext(2, frameCount, sampleRate);

    const master = offline.createGain();
    master.gain.value = 0.85;

    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;

    const limiter = offline.createDynamicsCompressor();
    limiter.threshold.value = -1.2;
    limiter.ratio.value = 20;
    limiter.knee.value = 0;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.1;

    master.connect(comp);
    comp.connect(limiter);
    limiter.connect(offline.destination);

    const offlineWetBus = offline.createGain();
    offlineWetBus.gain.value = 1;
    const offlineConvolver = offline.createConvolver();
    offlineConvolver.buffer = createPendopoImpulseResponse(offline);
    const offlineWetGain = offline.createGain();
    offlineWetGain.gain.value = 0.85;
    offlineWetBus.connect(offlineConvolver);
    offlineConvolver.connect(offlineWetGain);
    offlineWetGain.connect(offline.destination);

    const trackMap = new Map<string, { stopAt: (t: number, f: number) => void }>();
    const gongList: Array<(t: number, f: number) => void> = [];

    for (const ev of plan.events) {
      this.triggerEvent(offline, master, ev, ev.startTimeSec, offlineWetBus, trackMap, gongList);
    }

    const rendered = await offline.startRendering();
    this.mixer = prevMixer;
    return rendered;
  }
}

export const sharedAudioEngine = new GamelanAudioEngine();
