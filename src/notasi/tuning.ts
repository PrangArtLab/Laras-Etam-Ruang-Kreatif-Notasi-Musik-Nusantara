import { Laras, Pathet, SistemNada, TuningMap } from '../model/types';

/**
 * REFERENSI FREKUENSI GAMELAN JAWA (ACUAN TUMBUK NEM / OKTAF TENGAH)
 *
 * 1. LARAS SLENDRO (Dasar 1 = ~268 Hz):
 *    1 (Ji)  Panunggul : ~268 Hz (0 sen)
 *    2 (Ro)  Gulu      : ~307 Hz (+235 sen dari 268 Hz)
 *    3 (Lu)  Dhadha    : ~352 Hz (+472 sen dari 268 Hz)
 *    5 (Ma)  Lima      : ~404 Hz (+710 sen dari 268 Hz)
 *    6 (Nem) Nem       : ~463 Hz (+946 sen dari 268 Hz)
 *    1'      Panunggul : ~536 Hz (+1200 sen)
 *
 * 2. LARAS PELOG (Dasar 1 = ~282 Hz, Tumbuk Nem 6 = ~463 Hz):
 *    1 (Ji)  Bem       : ~282 Hz (0 sen)
 *    2 (Ro)  Gulu      : ~304 Hz (+130 sen dari 282 Hz)
 *    3 (Lu)  Dhadha    : ~332 Hz (+283 sen dari 282 Hz)
 *    4 (Pat) Pelog     : ~390 Hz (+561 sen dari 282 Hz)
 *    5 (Ma)  Lima      : ~422 Hz (+698 sen dari 282 Hz)
 *    6 (Nem) Nem       : ~463 Hz (+858 sen dari 282 Hz — Tumbuk Nem)
 *    7 (Pi)  Barang    : ~512 Hz (+1032 sen dari 282 Hz)
 *    1'      Bem Tinggi: ~564 Hz (+1200 sen)
 */
export const GAMELAN_BASE_HZ_TUMBUK_NEM: Record<Laras, number> = {
  slendro: 268.0,
  pelog: 282.0,
};

export const DEFAULT_TUNING: TuningMap = {
  slendro: {
    1: 0,
    2: 235,
    3: 472,
    5: 710,
    6: 946,
  },
  pelog: {
    1: 0,
    2: 130,
    3: 283,
    4: 561,
    5: 698,
    6: 858,
    7: 1032,
  },
  kustom: {
    1: 0,
    2: 200,
    3: 400,
    4: 500,
    5: 700,
    6: 900,
    7: 1100,
  },
};

export const DIATONIS_CENTS: Record<1 | 2 | 3 | 4 | 5 | 6 | 7, number> = {
  1: 0,
  2: 200,
  3: 400,
  4: 500,
  5: 700,
  6: 900,
  7: 1100,
};

const NOTE_BASE_FREQ: Record<string, number> = {
  Cb3: 123.47,
  C3: 130.81,
  'C#3': 138.59,
  Db3: 138.59,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  'F#3': 185.0,
  Gb3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  Cb4: 246.94,
  C4: 261.63,
  'C#4': 277.18,
  Db4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  Gb4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  // Tanpa angka oktaf (default oktaf 4)
  C: 261.63,
  'C#': 277.18,
  Db: 277.18,
  D: 293.66,
  Eb: 311.13,
  E: 329.63,
  F: 349.23,
  'F#': 369.99,
  Gb: 369.99,
  G: 392.0,
  Ab: 415.3,
  A: 440.0,
  Bb: 466.16,
  B: 493.88,
  Cb: 246.94,
};

export function getNadaDasarFrequency(nadaDasar = 'C4'): number {
  const cleaned = nadaDasar
    .replace(/^\s*1\s*=\s*/i, '')
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .trim();
  return NOTE_BASE_FREQ[cleaned] ?? 261.63;
}

export function getPathetOffsetCents(laras: Laras, pathet: Pathet): number {
  if (laras === 'slendro') {
    if (pathet === 'sanga') return 20;
    if (pathet === 'manyura') return 40;
    return 0;
  }
  if (pathet === 'barang') return 15;
  if (pathet === 'lima') return -15;
  return 0;
}

export interface FrequencyExtraOptions {
  sistemNada?: SistemNada;
  kromatik?: 'naik' | 'turun' | 'pugar';
  extraCents?: number;
  octaveTranspose?: number;
}

export function getNoteCents(
  derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  oktaf: -2 | -1 | 0 | 1 | 2,
  laras: Laras,
  pathet: Pathet,
  tuning: TuningMap = DEFAULT_TUNING,
  extra: FrequencyExtraOptions = {}
): number {
  const sistem = extra.sistemNada ?? (laras === 'slendro' ? 'slendro' : 'pelog');
  let cents = 0;
  let pathetOffset = 0;

  if (
    sistem === 'diatonis_umum' ||
    sistem === 'diatonis_minor' ||
    sistem === 'pentatonik_mayor' ||
    sistem === 'pentatonik_minor'
  ) {
    cents = DIATONIS_CENTS[derajat] ?? 0;
  } else if (sistem === 'kustom') {
    cents = tuning.kustom?.[derajat] ?? DIATONIS_CENTS[derajat] ?? 0;
  } else if (sistem === 'slendro') {
    if (derajat === 4 || derajat === 7) {
      cents = derajat === 4 ? tuning.slendro[3] : tuning.slendro[6];
    } else {
      cents = tuning.slendro[derajat] ?? 0;
    }
    pathetOffset = getPathetOffsetCents('slendro', pathet);
  } else {
    cents = tuning.pelog[derajat] ?? 0;
    pathetOffset = getPathetOffsetCents('pelog', pathet);
  }

  const chromaticCents =
    extra.kromatik === 'naik' ? 100 : extra.kromatik === 'turun' ? -100 : 0;
  const transposeOctaves = extra.octaveTranspose ?? 0;

  return (
    cents +
    (oktaf + transposeOctaves) * 1200 +
    pathetOffset +
    chromaticCents +
    (extra.extraCents ?? 0)
  );
}

export function getNoteFrequency(
  derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  oktaf: -2 | -1 | 0 | 1 | 2,
  laras: Laras,
  pathet: Pathet,
  nadaDasar = 'C4',
  tuning: TuningMap = DEFAULT_TUNING,
  extra: FrequencyExtraOptions = {}
): number {
  const sistem = extra.sistemNada ?? (laras === 'slendro' ? 'slendro' : 'pelog');
  const trimmedDasar = (nadaDasar || '').trim();
  const isDefaultGenericDasar =
    !trimmedDasar || trimmedDasar === 'C4' || trimmedDasar === 'C' || trimmedDasar === '1=C';

  // Gunakan acuan fisik Gamelan Jawa Tumbuk Nem (~268 Hz Sléndro, ~282 Hz Pélog)
  // apabila sistem nada adalah gamelan dan pengguna tidak memaksa nada dasar Barat lain.
  const baseHz =
    (sistem === 'slendro' || sistem === 'pelog') && isDefaultGenericDasar
      ? GAMELAN_BASE_HZ_TUMBUK_NEM[sistem]
      : getNadaDasarFrequency(nadaDasar);

  const totalCents = getNoteCents(derajat, oktaf, laras, pathet, tuning, extra);
  return baseHz * Math.pow(2, totalCents / 1200);
}
