import { Gatra, LayerNumber, Score, TimeSignatureSpec, Token, ValidationIssue } from './types';
import { genId, getEffectiveSistemNada } from './migration';
import { getCellCountForTimeSignature, resolveEffectiveTimeSignature } from './timeSignature';
import { isVocalInstrument } from '../notasi/midiInstruments';

const KOLOTOMIK_MODS = new Set(['N', 'P', '=', '-', 'G', 'S0', 'S9', 'SG', 'SJ']);

export function getTokenBeatWeight(token: Token | null | undefined): number {
  if (!token) return 0;
  if (token.tipe === 'penanda') return 0;
  const mods = token.mod ?? [];
  if (mods.includes('L') || mods.includes('U2')) return 0.125;
  if (mods.includes('K')) return 0.25;
  if (mods.includes('J')) return 0.5;
  return 1;
}

export function countGatraBeats(
  gatra: Gatra,
  layer: LayerNumber = 1,
  timeSpec?: TimeSignatureSpec
): number {
  const expected = timeSpec ? getCellCountForTimeSignature(timeSpec) : gatra.sel.length || 4;
  let total = 0;
  let filled = 0;
  for (const cell of gatra.sel) {
    const tok = cell.lapisan?.[layer];
    if (tok) {
      filled += 1;
      total += getTokenBeatWeight(tok);
    }
  }
  if (filled === 0) return expected; // Gatra kosong tidak memicu peringatan prematur
  return Math.round(total * 1000) / 1000;
}

export function findDisallowedSlendroNotes(score: Score): Array<{ derajat: 4 | 7 }> {
  const found = new Set<4 | 7>();
  for (const bag of score.bagian) {
    for (const ins of bag.instrumen) {
      for (const gtr of ins.gatra) {
        const lists = [gtr.sel, gtr.selKiri ?? []];
        for (const list of lists) {
          for (const cell of list) {
            for (const layerKey of [1, 2, 3, 4] as LayerNumber[]) {
              const tok = cell.lapisan?.[layerKey];
              if (!tok || tok.tipe !== 'nada') continue;
              if (tok.derajat === 4 || tok.derajat === 7) {
                found.add(tok.derajat);
              }
              if (
                tok.kempyungPasangan &&
                (tok.kempyungPasangan.derajat === 4 || tok.kempyungPasangan.derajat === 7)
              ) {
                found.add(tok.kempyungPasangan.derajat);
              }
            }
          }
        }
      }
    }
  }
  return Array.from(found).map((derajat) => ({ derajat }));
}

export function relocateKolotomikFromSela(
  gatraList: Gatra[]
): { gatra: Gatra[]; relocatedCount: number } {
  const cloned = JSON.parse(JSON.stringify(gatraList)) as Gatra[];
  let relocatedCount = 0;

  const linearCells: Array<{ gIdx: number; sIdx: number }> = [];
  cloned.forEach((g, gi) => {
    g.sel.forEach((_s, si) => linearCells.push({ gIdx: gi, sIdx: si }));
  });

  for (let i = 0; i < linearCells.length; i += 1) {
    const { gIdx, sIdx } = linearCells[i];
    const cell = cloned[gIdx].sel[sIdx];
    const tok = cell.lapisan?.[1];
    if (!tok || tok.tipe !== 'sela' || !tok.mod || tok.mod.length === 0) continue;

    const kolMods = tok.mod.filter((m) => KOLOTOMIK_MODS.has(m));
    if (kolMods.length === 0) continue;

    let targetIdx = -1;
    for (let j = i + 1; j < linearCells.length; j += 1) {
      const cand = cloned[linearCells[j].gIdx].sel[linearCells[j].sIdx].lapisan?.[1];
      if (cand && cand.tipe === 'nada') {
        targetIdx = j;
        break;
      }
    }
    if (targetIdx >= 0) {
      const targetCell = cloned[linearCells[targetIdx].gIdx].sel[linearCells[targetIdx].sIdx];
      const targetTok = targetCell.lapisan[1]!;
      const existingMods = new Set(targetTok.mod ?? []);
      kolMods.forEach((m) => existingMods.add(m));
      targetTok.mod = Array.from(existingMods);
      if (tok.plesedan && !targetTok.plesedan) {
        targetTok.plesedan = tok.plesedan;
      }
      tok.mod = tok.mod.filter((m) => !KOLOTOMIK_MODS.has(m));
      tok.plesedan = '';
      relocatedCount += kolMods.length;
    }
  }

  return { gatra: cloned, relocatedCount };
}

export function validateScore(score: Score): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  score.bagian.forEach((bag, bi) => {
    const activeSistem = getEffectiveSistemNada(score, bi);
    const isSlendroStrict = activeSistem === 'slendro';

    if (!bag.label.trim()) {
      issues.push({
        id: genId('val'),
        tingkat: 'peringatan',
        kode: 'LABEL_KOSONG',
        pesan: `Bagian #${bi + 1} belum memiliki label bagian (mis. Buka, Umpak, Ngelik, Bait).`,
        lokasi: { bagianIdx: bi, instrumenIdx: 0, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan' },
      });
    }

    bag.instrumen.forEach((ins, ii) => {
      let openRepeatCount = 0;

      ins.gatra.forEach((gtr, gi) => {
        const effTimeSig = resolveEffectiveTimeSignature(score, bag, gtr);
        const expectedBeats = getCellCountForTimeSignature(effTimeSig);
        const beats = countGatraBeats(gtr, 1, effTimeSig);
        const hasAnyToken = gtr.sel.some((s) => Boolean(s.lapisan?.[1]));

        // 1. Cek ketukan gatra sesuai birama manual (kecuali mode 'bebas' atau belum diisi)
        if (
          effTimeSig.mode !== 'bebas' &&
          hasAnyToken &&
          Math.abs(beats - expectedBeats) > 0.01
        ) {
          issues.push({
            id: genId('val'),
            tingkat: 'peringatan',
            kode: 'KETUKAN_TIDAK_SESUAI',
            pesan: `${ins.label} Birama/Gatra ${gtr.nomor}: berjumlah ${beats} ketukan (aturan ${effTimeSig.pembilang}/${effTimeSig.penyebut} = ${expectedBeats}).`,
            lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: 0, barisTangan: 'kanan' },
          });
        }

        gtr.sel.forEach((cell, si) => {
          const tok = cell.lapisan?.[1];
          if (!tok) return;

          // 2. Cek laras Sléndro (hanya jika sistemNada === 'slendro'; bebas untuk diatonis_umum/kustom/pelog)
          if (isSlendroStrict && tok.tipe === 'nada') {
            if (tok.derajat === 4 || tok.derajat === 7) {
              issues.push({
                id: genId('val'),
                tingkat: 'galat',
                kode: 'NADA_LUAR_LARAS',
                pesan: `${ins.label} Gatra ${gtr.nomor} ketukan ${si + 1}: Nada ${tok.derajat} tidak ada di laras sléndro.`,
                lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: si, barisTangan: 'kanan' },
              });
            }
            if (
              tok.kempyungPasangan &&
              (tok.kempyungPasangan.derajat === 4 || tok.kempyungPasangan.derajat === 7)
            ) {
              issues.push({
                id: genId('val'),
                tingkat: 'galat',
                kode: 'NADA_LUAR_LARAS',
                pesan: `${ins.label} Gatra ${gtr.nomor}: Kempyung mengandung nada ${tok.kempyungPasangan.derajat} di luar laras sléndro.`,
                lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: si, barisTangan: 'kanan' },
              });
            }
          }

          // 3. Cek kolotomik pada sela
          if (
            tok.tipe === 'sela' &&
            tok.mod &&
            tok.mod.some((m) => KOLOTOMIK_MODS.has(m))
          ) {
            issues.push({
              id: genId('val'),
              tingkat: 'peringatan',
              kode: 'KOLOTOMIK_PADA_SELA',
              pesan: `${ins.label} Gatra ${gtr.nomor} sel ${si + 1}: Simbol kolotomik menempel pada sela (•).`,
              lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: si, barisTangan: 'kanan' },
            });
          }

          // 4. Cek pengulangan [ dan ]
          if (tok.mod?.includes('ULANG-BUKA') || tok.kode === 'ULANG-BUKA') {
            openRepeatCount += 1;
          }
          if (tok.mod?.includes('ULANG-TUTUP') || tok.kode === 'ULANG-TUTUP') {
            if (openRepeatCount <= 0) {
              issues.push({
                id: genId('val'),
                tingkat: 'peringatan',
                kode: 'ULANG_TIDAK_BERPASANGAN',
                pesan: `${ins.label} Gatra ${gtr.nomor}: Tanda pengulangan tutup (]) tanpa tanda buka ([).`,
                lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: si, barisTangan: 'kanan' },
              });
            } else {
              openRepeatCount -= 1;
            }
          }

          // 5. Cek lirik pada non-nada vokal
          if (isVocalInstrument(ins.jenis) && cell.lirik?.trim() && tok.tipe === 'sela') {
            issues.push({
              id: genId('val'),
              tingkat: 'peringatan',
              kode: 'LIRIK_TIDAK_SELARAS',
              pesan: `${ins.label} Gatra ${gtr.nomor} sel ${si + 1}: Cakepan "${cell.lirik}" menempel pada sela tanpa nada.`,
              lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: gi, selIdx: si, barisTangan: 'kanan' },
            });
          }
        });
      });

      if (openRepeatCount > 0) {
        issues.push({
          id: genId('val'),
          tingkat: 'peringatan',
          kode: 'ULANG_TIDAK_BERPASANGAN',
          pesan: `${ins.label}: Ada tanda pengulangan buka ([) yang belum ditutup dengan (]).`,
          lokasi: { bagianIdx: bi, instrumenIdx: ii, gatraIdx: 0, selIdx: 0, barisTangan: 'kanan' },
        });
      }
    });
  });

  return issues;
}
