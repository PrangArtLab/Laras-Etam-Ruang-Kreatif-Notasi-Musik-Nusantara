import test from 'node:test';
import assert from 'node:assert/strict';
import { mapKeyEventToAction, KeymapContext } from '../src/notasi/keyboard';
import {
  convertPelogToSlendro,
  parseClipboardNotasi,
  tokenToAngkaText,
  tokenToKridhamardawaRaw,
  transposeChordSymbol,
  transposeScoreByStep,
} from '../src/notasi/conversion';
import { getNoteFrequency } from '../src/notasi/tuning';
import { createEmptyCell, createEmptyGatra, genId } from '../src/model/migration';
import { BUILTIN_PRESETS } from '../src/model/presets';
import { relocateKolotomikFromSela, validateScore } from '../src/model/validation';
import {
  getBeatGroupRanges,
  getDefaultBeatGrouping,
  getMetronomeAccentPattern,
  parseTimeSignatureString,
} from '../src/model/timeSignature';
import {
  createDefaultMidiConfig,
  getInstrumentCatalogEntry,
  INSTRUMENT_CATALOG,
} from '../src/notasi/midiInstruments';
import { BUILTIN_CUSTOM_PACKS, parseNpackJson } from '../src/notasi/customNotation';
import { createBackupArchive, parseBackupArchive } from '../src/editor/backupArchive';
import { buildMidiFileBytes } from '../src/export/exportMidi';
import { createInitialEditorState, editorReducer } from '../src/editor/reducer';
import { buildPlaybackPlan } from '../src/playback/scheduler';
import { encodeWavPcm16 } from '../src/export/exportWav';
import { importScoreFromJsonString } from '../src/export/exportJson';
import {
  calculateTokenBeats,
  evaluateNotAngkaTextBar,
  formatTempoDisplay,
  getScaledPitchName,
  KEY_SIGNATURES,
  neutralAngkaJsonToScore,
  resolveBarAccidentals,
  scoreToNeutralAngkaJson,
  TEMPO_TERMS,
} from '../src/notasi/teoriAngka';

function makeKeyCtx(overrides: Partial<KeymapContext> = {}): KeymapContext {
  return {
    modeInput: 'kepatihan',
    laras: 'pelog',
    instrumentType: 'balungan',
    pendingSequence: null,
    pendingModifiers: [],
    pendingPlesedan: null,
    waitingKempyungSecondNote: false,
    ...overrides,
  };
}

test('Kepatihan US keyboard mapping: sedheng, alit, ageng, and sequence 8/9', () => {
  const act3 = mapKeyEventToAction(
    { code: 'Digit3', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx()
  );
  assert.deepEqual(act3, { type: 'insert_note', derajat: 3, oktaf: 0 });

  const actAgeng = mapKeyEventToAction(
    { code: 'KeyE', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx()
  );
  assert.deepEqual(actAgeng, { type: 'insert_note', derajat: 3, oktaf: -1 });

  const actAlit = mapKeyEventToAction(
    { code: 'Digit5', shiftKey: true, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx()
  );
  assert.deepEqual(actAlit, { type: 'insert_note', derajat: 5, oktaf: 1 });

  const seq8 = mapKeyEventToAction(
    { code: 'Digit8', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx()
  );
  assert.deepEqual(seq8, { type: 'start_sequence', key: '8' });

  const seq8Then7 = mapKeyEventToAction(
    { code: 'Digit7', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx({ pendingSequence: '8' })
  );
  assert.equal(seq8Then7.type, 'insert_note');
  if (seq8Then7.type === 'insert_note') {
    assert.equal(seq8Then7.derajat, 7);
    assert.equal(seq8Then7.oktaf, -1);
  }
});

test('Slendro rejects degree 4 and 7 with exact Indonesian message', () => {
  const act4 = mapKeyEventToAction(
    { code: 'Digit4', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx({ laras: 'slendro' })
  );
  assert.deepEqual(act4, { type: 'error', message: 'Nada 4 tidak ada di laras sléndro.' });

  const act7 = mapKeyEventToAction(
    { code: 'KeyU', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx({ laras: 'slendro' })
  );
  assert.deepEqual(act7, { type: 'error', message: 'Nada 7 tidak ada di laras sléndro.' });
});

test('Kridhamardawa raw string serialization for kolotomik, duration, and kempyung', () => {
  assert.equal(
    tokenToKridhamardawaRaw({ tipe: 'nada', derajat: 6, oktaf: 0, mod: ['N'] }),
    'n6'
  );
  assert.equal(
    tokenToKridhamardawaRaw({ tipe: 'nada', derajat: 3, oktaf: 0, mod: ['G'] }),
    'g3'
  );
  assert.equal(
    tokenToKridhamardawaRaw({
      tipe: 'nada',
      derajat: 2,
      oktaf: 0,
      kempyungPasangan: { derajat: 5, oktaf: 0 },
    }),
    '2/5'
  );
  assert.equal(
    tokenToAngkaText({ tipe: 'nada', derajat: 1, oktaf: 1 }),
    '1\u0307'
  );
});

test('Pelog to Slendro conversion & scale transposition', () => {
  const score = BUILTIN_PRESETS[0].create();
  score.laras = 'pelog';
  score.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1] = {
    tipe: 'nada',
    derajat: 4,
    oktaf: 0,
  };
  score.bagian[0].instrumen[0].gatra[0].sel[1].lapisan[1] = {
    tipe: 'nada',
    derajat: 7,
    oktaf: 0,
  };

  const replaced = convertPelogToSlendro(score, 'replace');
  assert.equal(replaced.laras, 'slendro');
  const firstTok = replaced.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1];
  const secondTok = replaced.bagian[0].instrumen[0].gatra[0].sel[1].lapisan[1];
  assert.equal(firstTok?.derajat, 3);
  assert.equal(secondTok?.derajat, 6);

  const kept = convertPelogToSlendro(score, 'keep');
  assert.equal(kept.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1]?.ditandaiMerah, true);

  const transposed = transposeScoreByStep(replaced, 1);
  assert.equal(transposed.rejectedCount, 0);
});

test('Clipboard parser & kolotomik relocation from sela', () => {
  const parsed = parseClipboardNotasi('3 5 6 5 | n2 . g1 -', 'pelog');
  assert.equal(parsed.cells.length, 8);
  assert.equal(parsed.unrecognizedTokens.length, 0);

  const g = createEmptyGatra(1);
  g.sel[0].lapisan[1] = { tipe: 'sela', mod: ['N'] };
  g.sel[1].lapisan[1] = { tipe: 'nada', derajat: 6, oktaf: 0 };
  const reloc = relocateKolotomikFromSela([g]);
  assert.equal(reloc.relocatedCount, 1);
  assert.equal(reloc.gatra[0].sel[0].lapisan[1]?.mod?.includes('N') ?? false, false);
  assert.equal(reloc.gatra[0].sel[1].lapisan[1]?.mod?.includes('N'), true);
});

test('Score validation catches slendro 4/7 and editorReducer supports 120+ undo/redo steps', () => {
  const score = BUILTIN_PRESETS[1].create();
  score.id = genId('test');
  score.laras = 'slendro';
  const badCell = createEmptyCell(0);
  badCell.lapisan[1] = { tipe: 'nada', derajat: 4, oktaf: 0 };
  score.bagian[0].instrumen[0].gatra[0].sel[0] = badCell;

  const issues = validateScore(score);
  assert.ok(issues.some((i) => i.tingkat === 'galat' && i.kode === 'NADA_LUAR_LARAS'));

  let state = createInitialEditorState(BUILTIN_PRESETS[0].create());
  for (let i = 0; i < 120; i += 1) {
    const deg = ([1, 2, 3, 5, 6] as const)[i % 5];
    state = editorReducer(state, { type: 'INSERT_NOTE', derajat: deg, oktaf: 0 });
  }
  assert.equal(state.past.length, 120);
  for (let i = 0; i < 120; i += 1) {
    state = editorReducer(state, { type: 'UNDO' });
  }
  assert.equal(state.past.length, 0);
  assert.equal(state.future.length, 120);
});

test('Tuning frequencies, playback plan, and WAV PCM16 peak <= -1 dBFS', () => {
  const f1 = getNoteFrequency(1, 0, 'pelog', 'nem', 'C4');
  const f1Oct = getNoteFrequency(1, 1, 'pelog', 'nem', 'C4');
  assert.ok(Math.abs(f1Oct / f1 - 2) < 0.001);

  const score = BUILTIN_PRESETS[0].create();
  const plan = buildPlaybackPlan(score, { countInBeats: 4 });
  assert.ok(plan.events.length > 4);
  assert.ok(plan.totalDurationSec > 2);

  // Mock minimal AudioBuffer object for encodeWavPcm16
  const sampleRate = 44100;
  const ch0 = new Float32Array(sampleRate);
  const ch1 = new Float32Array(sampleRate);
  for (let i = 0; i < ch0.length; i += 1) {
    // Hot signal amplitude 1.4 to ensure -1 dBFS limiting works
    const v = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 1.4;
    ch0[i] = v;
    ch1[i] = v;
  }
  const fakeBuffer = {
    length: ch0.length,
    numberOfChannels: 2,
    sampleRate,
    duration: 1,
    getChannelData: (idx: number) => (idx === 0 ? ch0 : ch1),
  } as unknown as AudioBuffer;

  const { blob, peakDb } = encodeWavPcm16(fakeBuffer, sampleRate);
  assert.equal(blob.type, 'audio/wav');
  assert.ok(blob.size === 44 + sampleRate * 4);
  assert.ok(peakDb <= -0.99, `Expected peak <= -0.99 dBFS, got ${peakDb}`);
});

test('Manual polymetric Time Signature engine: parsing, groupings, accents, and ranges', () => {
  const spec78 = parseTimeSignatureString('7/8');
  assert.equal(spec78.mode, 'kombinasi');
  assert.equal(spec78.pembilang, 7);
  assert.equal(spec78.penyebut, 8);
  assert.deepEqual(spec78.pengelompokanKetuk, [3, 2, 2]);
  assert.deepEqual(getDefaultBeatGrouping(7, 8), [3, 2, 2]);

  const accents78 = getMetronomeAccentPattern(spec78);
  assert.deepEqual(accents78, ['strong', 'soft', 'soft', 'medium', 'soft', 'medium', 'soft']);

  const ranges78 = getBeatGroupRanges(spec78, 7);
  assert.deepEqual(ranges78, [
    { start: 0, end: 2 },
    { start: 3, end: 4 },
    { start: 5, end: 6 },
  ]);

  const specBebas = parseTimeSignatureString('Bebas');
  assert.equal(specBebas.mode, 'bebas');
  assert.equal(specBebas.tampilkanSimbol, 'tersembunyi');
});

test('Validation adapts to 3/4, 7/8, bebas mode, and diatonis_umum (allows 4 & 7)', () => {
  // 1. 3/4 with 3 beats passes KETUKAN_TIDAK_SESUAI
  const score34 = BUILTIN_PRESETS[0].create();
  score34.birama = '3/4';
  score34.biramaSpec = parseTimeSignatureString('3/4');
  const g34 = createEmptyGatra(1, false, 3);
  g34.sel.forEach((cell, i) => {
    cell.lapisan[1] = { tipe: 'nada', derajat: ([1, 2, 3] as const)[i], oktaf: 0 };
  });
  score34.bagian = [
    {
      ...score34.bagian[0],
      instrumen: [{ ...score34.bagian[0].instrumen[0], gatra: [g34] }],
    },
  ];
  const issues34 = validateScore(score34);
  assert.equal(
    issues34.some((i) => i.kode === 'KETUKAN_TIDAK_SESUAI'),
    false
  );

  // 2. 7/8 with mismatched beat count flags KETUKAN_TIDAK_SESUAI
  const score78 = BUILTIN_PRESETS[0].create();
  score78.birama = '7/8';
  score78.biramaSpec = parseTimeSignatureString('7/8');
  const gBad = createEmptyGatra(1, false, 4);
  gBad.sel[0].lapisan[1] = { tipe: 'nada', derajat: 1, oktaf: 0 };
  score78.bagian[0].instrumen[0].gatra = [gBad];
  const issues78 = validateScore(score78);
  assert.ok(issues78.some((i) => i.kode === 'KETUKAN_TIDAK_SESUAI'));

  // 3. Mode 'bebas' bypasses KETUKAN_TIDAK_SESUAI even on arbitrary beat count
  score78.biramaSpec = parseTimeSignatureString('Bebas');
  const issuesBebas = validateScore(score78);
  assert.equal(
    issuesBebas.some((i) => i.kode === 'KETUKAN_TIDAK_SESUAI'),
    false
  );

  // 4. sistemNada === 'diatonis_umum' allows degrees 4 and 7 without NADA_LUAR_LARAS
  const scoreDiatonis = BUILTIN_PRESETS[0].create();
  scoreDiatonis.laras = 'slendro';
  scoreDiatonis.sistemNada = 'diatonis_umum';
  scoreDiatonis.bagian[0].sistemNada = 'diatonis_umum';
  scoreDiatonis.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1] = {
    tipe: 'nada',
    derajat: 4,
    oktaf: 0,
  };
  scoreDiatonis.bagian[0].instrumen[0].gatra[0].sel[1].lapisan[1] = {
    tipe: 'nada',
    derajat: 7,
    oktaf: 0,
  };
  const issuesDiatonis = validateScore(scoreDiatonis);
  assert.equal(
    issuesDiatonis.some((i) => i.kode === 'NADA_LUAR_LARAS'),
    false
  );
});

test('Chord symbol transposition and score-level chord transposition', () => {
  assert.equal(transposeChordSymbol('Cmaj7', 2), 'Dmaj7');
  assert.equal(transposeChordSymbol('F#m/C#', -1), 'Fm/C');
  assert.equal(transposeChordSymbol('Am7', 5), 'Dm7');

  const score = BUILTIN_PRESETS[0].create();
  score.sistemNada = 'diatonis_umum';
  score.bagian[0].sistemNada = 'diatonis_umum';
  score.bagian[0].instrumen[0].gatra[0].sel[0].simbolAkor = 'C';
  score.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1] = {
    tipe: 'nada',
    derajat: 1,
    oktaf: 0,
    simbolAkor: 'G7/B',
  };
  const { score: moved } = transposeScoreByStep(score, 2);
  const movedCell = moved.bagian[0].instrumen[0].gatra[0].sel[0];
  assert.equal(movedCell.simbolAkor, 'D');
  assert.equal(movedCell.lapisan[1]?.simbolAkor, 'A7/C#');
});

test('79-instrument Nusantara & Conventional catalog lookup and MIDI config', () => {
  assert.equal(INSTRUMENT_CATALOG.length, 79);

  const piano = getInstrumentCatalogEntry('piano');
  assert.equal(piano.gmProgram, 0);
  assert.equal(piano.twoHands, true);
  assert.equal(piano.group, 'Instrumen Umum / Konvensional');

  const sampeq = getInstrumentCatalogEntry('sampeq');
  assert.equal(sampeq.group, 'Tradisi Kutai & Kaltim');
  assert.equal(sampeq.isPercussion, false);

  const midiCfg = createDefaultMidiConfig('rebaban');
  assert.equal(midiCfg.gmProgram, 40);
  assert.equal(midiCfg.timbreFamily, 'bowed_string');
});

test('.npack custom notation pack & .laras-backup.json workspace archive roundtrip', () => {
  const rawNpack = JSON.stringify(BUILTIN_CUSTOM_PACKS[0]);
  const parsedPack = parseNpackJson(rawNpack);
  assert.equal(parsedPack.id, BUILTIN_CUSTOM_PACKS[0].id);
  assert.equal(parsedPack.glyphs.length, BUILTIN_CUSTOM_PACKS[0].glyphs.length);
  assert.throws(() => parseNpackJson('{"invalid":true}'), /glyphs tidak ditemukan/i);

  const score = BUILTIN_PRESETS[0].create();
  const archive = createBackupArchive({
    scores: [score],
    customPacks: BUILTIN_CUSTOM_PACKS,
    perangkat: [],
    motifs: [],
  });
  const roundtrip = parseBackupArchive(JSON.stringify(archive));
  assert.equal(roundtrip.format, 'laras-etam-studio-backup');
  assert.equal(roundtrip.scores.length, 1);
  assert.equal(roundtrip.scores[0].judul, score.judul);
  assert.equal(roundtrip.customPacks.length, 1);
});

test('SMF MIDI export embeds MThd, Time Signature FF 58 04, and GM Program Change', () => {
  const score = BUILTIN_PRESETS[0].create();
  score.birama = '5/8';
  score.biramaSpec = parseTimeSignatureString('5/8');
  const bytes = buildMidiFileBytes(score);

  // Header "MThd"
  assert.equal(String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]), 'MThd');

  // Cari Meta Event Time Signature: FF 58 04 05 03 (5/8, 2^3 = 8)
  let foundTs = false;
  for (let i = 0; i < bytes.length - 5; i += 1) {
    if (
      bytes[i] === 0xff &&
      bytes[i + 1] === 0x58 &&
      bytes[i + 2] === 0x04 &&
      bytes[i + 3] === 5 &&
      bytes[i + 4] === 3
    ) {
      foundTs = true;
      break;
    }
  }
  assert.equal(foundTs, true, 'Expected Time Signature Meta Event FF 58 04 05 03 in MIDI bytes');

  // Pastikan minimal ada 1 Program Change (0xC0..0xCF)
  let foundProgramChange = false;
  for (let i = 14; i < bytes.length - 1; i += 1) {
    if ((bytes[i] & 0xf0) === 0xc0) {
      foundProgramChange = true;
      break;
    }
  }
  assert.equal(foundProgramChange, true, 'Expected GM Program Change event in MIDI bytes');
});

test('Notasi Angka Kriteria Uji: 15 key signatures, 15 tempo terms, pitch names & bar evaluation', () => {
  assert.equal(KEY_SIGNATURES.length, 15);
  assert.equal(TEMPO_TERMS.length, 15);
  assert.equal(getScaledPitchName(1, 'C', 'naik'), 'Cis');
  assert.equal(getScaledPitchName(7, 'C', 'turun'), 'Bes');
  assert.equal(getScaledPitchName(1, 'G'), 'G');
  assert.equal(formatTempoDisplay(100, 'Allegretto'), 'Allegretto (♩ = 100)');

  // 1. 4/4 valid
  const bar1 = evaluateNotAngkaTextBar('1 2 3 4 |', { birama: '4/4' });
  assert.equal(bar1.valid, true);
  assert.equal(bar1.totalKetuk, 4);

  // 2. Titik + setengah ketuk = 4
  const bar2 = evaluateNotAngkaTextBar('1. 2_ 3 4 |', { birama: '4/4' });
  assert.equal(bar2.valid, true);
  assert.equal(bar2.totalKetuk, 4);

  // 3. Kelebihan / kekurangan ketuk (1. 2 3 = 3.5 ketuk)
  const bar3 = evaluateNotAngkaTextBar('1. 2 3 |', { birama: '4/4' });
  assert.equal(bar3.valid, false);
  assert.equal(bar3.totalKetuk, 3.5);
  assert.ok(bar3.errors.some((e) => e.includes('3.5 ketuk')));

  // 4. Perpanjangan 4 ketuk
  const bar4 = evaluateNotAngkaTextBar('1 - - - |', { birama: '4/4' });
  assert.equal(bar4.valid, true);
  assert.equal(bar4.totalKetuk, 4);

  // 5. Pola 1 - . 2 = 4 ketuk
  const bar5 = evaluateNotAngkaTextBar('1 - . 2 |', { birama: '4/4' });
  assert.equal(bar5.valid, true);
  assert.equal(bar5.totalKetuk, 4);

  // 6. Titik standalone di antara dua angka ditolak
  const bar6 = evaluateNotAngkaTextBar('1 . 2 3 |', { birama: '4/4' });
  assert.equal(bar6.valid, false);
  assert.ok(bar6.errors.some((e) => /di antara dua angka/i.test(e)));

  // 7. Full-bar rest )0(
  const bar7 = evaluateNotAngkaTextBar(')0( |', { birama: '4/4' });
  assert.equal(bar7.valid, true);
  assert.equal(bar7.totalKetuk, 4);

  // 8. Aksidental dalam 1 birama + pembatal pugar 'n'
  const bar8 = evaluateNotAngkaTextBar('1/ 1 1n 1 |', { birama: '4/4', nadaDasar: 'C' });
  assert.equal(bar8.valid, true);
  assert.deepEqual(bar8.noteNames, ['Cis', 'Cis', 'C', 'C']);

  // 9. Pentatonik mayor menolak derajat 4 & 7
  const bar9 = evaluateNotAngkaTextBar('1 2 4 5 |', {
    birama: '4/4',
    nadaDasar: 'C',
    tanggaNada: 'pentatonik_mayor',
  });
  assert.equal(bar9.valid, false);
  assert.ok(bar9.errors.some((e) => e.includes('4 bukan nada pentatonik C')));

  // 10. Tanda diam (0) tidak boleh diberi lirik
  const bar10 = evaluateNotAngkaTextBar('1 0 3 5 |', {
    birama: '4/4',
    lirikList: ['Ku', 'su', 'ka', 'mu'],
  });
  assert.equal(bar10.valid, false);
  assert.ok(bar10.errors.some((e) => /tidak boleh diberi lirik/i.test(e)));
});

test('Notasi Angka keyboard mapping, reducer actions, and validateScore rules', () => {
  // Titik (.) -> toggle_titik, n -> pugar, Pentatonik blocks 4/7
  assert.deepEqual(
    mapKeyEventToAction(
      { code: 'Period', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
      makeKeyCtx({ modeInput: 'angka', sistemNada: 'diatonis_umum' })
    ),
    { type: 'toggle_titik' }
  );
  assert.deepEqual(
    mapKeyEventToAction(
      { code: 'KeyN', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
      makeKeyCtx({ modeInput: 'angka', sistemNada: 'diatonis_umum' })
    ),
    { type: 'toggle_kromatik', kind: 'pugar' }
  );
  const pentaErr = mapKeyEventToAction(
    { code: 'Digit4', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false },
    makeKeyCtx({ modeInput: 'angka', sistemNada: 'pentatonik_mayor' })
  );
  assert.equal(pentaErr.type, 'error');

  // Reducer: TOGGLE_TITIK lookback & TOGGLE_KROMATIK pugar & SET_GATRA_BARLINE & TOGGLE_FULL_BAR_REST
  const kosong = BUILTIN_PRESETS.find((p) => p.id === 'kosong')!.create();
  let state = createInitialEditorState(kosong);
  state = editorReducer(state, { type: 'INSERT_NOTE', derajat: 1, oktaf: 0 });
  state = editorReducer(state, { type: 'TOGGLE_TITIK' });
  const dottedTok = state.score.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1];
  assert.equal(dottedTok?.titik, 1);
  assert.equal(calculateTokenBeats(dottedTok), 1.5);

  state = editorReducer(state, { type: 'TOGGLE_KROMATIK', mode: 'pugar' });
  assert.equal(state.score.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1]?.kromatik, 'pugar');

  state = editorReducer(state, {
    type: 'SET_GATRA_BARLINE',
    bagianIdx: 0,
    instrumenIdx: 0,
    gatraIdx: 0,
    garisBirama: 'ulang_buka',
  });
  assert.equal(state.score.bagian[0].instrumen[0].gatra[0].garisBirama, 'ulang_buka');

  state = editorReducer(state, {
    type: 'TOGGLE_FULL_BAR_REST',
    bagianIdx: 0,
    instrumenIdx: 0,
    gatraIdx: 1,
  });
  assert.equal(state.score.bagian[0].instrumen[0].gatra[1].istirahatPenuh, true);

  // validateScore checks: LIRIK_PADA_TANDA_DIAM, TITIK_TANPA_NADA, NADA_BUKAN_PENTATONIK
  const badScore = BUILTIN_PRESETS[0].create();
  badScore.sistemNada = 'pentatonik_mayor';
  badScore.bagian[0].sistemNada = 'pentatonik_mayor';
  badScore.bagian[0].instrumen[0].gatra[0].sel[0].lapisan[1] = { tipe: 'sela' };
  badScore.bagian[0].instrumen[0].gatra[0].sel[0].lirik = 'Salah';
  badScore.bagian[0].instrumen[0].gatra[0].sel[1].lapisan[1] = { tipe: 'sela', isStandaloneDot: true };
  badScore.bagian[0].instrumen[0].gatra[0].sel[2].lapisan[1] = { tipe: 'nada', derajat: 4, oktaf: 0 };

  const issues = validateScore(badScore);
  assert.ok(issues.some((i) => i.kode === 'LIRIK_PADA_TANDA_DIAM'));
  assert.ok(issues.some((i) => i.kode === 'TITIK_TANPA_NADA'));
  assert.ok(issues.some((i) => i.kode === 'NADA_BUKAN_PENTATONIK'));
});

test('Twinkle Twinkle preset & Neutral Notasi Angka JSON schema roundtrip + Playback', () => {
  const twinkle = BUILTIN_PRESETS.find((p) => p.id === 'twinkle-not-angka')?.create();
  assert.ok(twinkle, 'Expected twinkle-not-angka built-in preset');
  assert.equal(twinkle.notasi, 'angka');
  assert.equal(twinkle.bagian[0].instrumen[0].gatra.length, 12);

  // Neutral JSON roundtrip & importScoreFromJsonString
  const neutral = scoreToNeutralAngkaJson(twinkle);
  assert.equal(neutral.judul, twinkle.judul);
  assert.equal(neutral.tanda_birama.ketuk, 4);
  assert.equal(neutral.tangga_nada, 'diatonik_mayor');
  assert.equal(neutral.birama.length, 12);

  const restored = neutralAngkaJsonToScore(neutral);
  assert.equal(restored.judul, twinkle.judul);
  assert.equal(restored.notasi, 'angka');

  const imported = importScoreFromJsonString(JSON.stringify(neutral));
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.score.bagian[0].instrumen[0].gatra.length, 12);
  }

  // Bar accidental inheritance + stacked chord + fermata in playback scheduler
  const customBar = createEmptyGatra(1, false, 4);
  customBar.sel[0].lapisan[1] = {
    tipe: 'nada',
    derajat: 1,
    oktaf: 0,
    kromatik: 'naik',
    nadaTumpuk: [{ derajat: 3, oktaf: 0 }],
    ekspresi: 'fermata',
  };
  customBar.sel[1].lapisan[1] = { tipe: 'nada', derajat: 1, oktaf: 0 };
  customBar.sel[2].lapisan[1] = { tipe: 'nada', derajat: 1, oktaf: 0, kromatik: 'pugar' };
  customBar.sel[3].lapisan[1] = { tipe: 'nada', derajat: 1, oktaf: 0 };

  const accResolved = resolveBarAccidentals(customBar.sel, 1);
  assert.deepEqual(accResolved, ['naik', 'naik', undefined, undefined]);

  twinkle.bagian[0].instrumen[0].gatra = [customBar];
  const plan = buildPlaybackPlan(twinkle, { countInBeats: 0 });
  const cell0Notes = plan.events.filter((e) => e.address?.selIdx === 0 && !e.isMetronome);
  // 1 base note + 1 stacked note = 2 note events at selIdx 0
  assert.equal(cell0Notes.length, 2);
  // Fermata multiplier (~1.75 * 0.6s = ~1.05s at 100 BPM)
  assert.ok(cell0Notes[0].durationSec > 0.9);
});

