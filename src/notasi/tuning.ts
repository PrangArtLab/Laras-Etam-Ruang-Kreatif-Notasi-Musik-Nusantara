export type LarasMode = 'slendro' | 'pelog' | 'barat';

export interface LarasPitchSpec {
  notasi: string;
  namaNada: string;
  frekuensiHz: number;
  pendekatanBarat: string;
  deviasiCents: number;
}

/**
 * Referensi Frekuensi Gamelan Jawa (Acuan Tumbuk Nem / Oktaf Tengah)
 */
export const TUMBUK_NEM_SLENDRO: LarasPitchSpec[] = [
  { notasi: '1', namaNada: 'Panunggul (Ji)', frekuensiHz: 268, pendekatanBarat: 'C4', deviasiCents: 42 },
  { notasi: '2', namaNada: 'Gulu (Ro)', frekuensiHz: 307, pendekatanBarat: 'D4', deviasiCents: 77 },
  { notasi: '3', namaNada: 'Dhadha (Lu)', frekuensiHz: 352, pendekatanBarat: 'F4', deviasiCents: 14 },
  { notasi: '5', namaNada: 'Lima (Ma)', frekuensiHz: 404, pendekatanBarat: 'G4', deviasiCents: 52 },
  { notasi: '6', namaNada: 'Nem (Tumbuk)', frekuensiHz: 463, pendekatanBarat: 'Bb4', deviasiCents: -12 },
  { notasi: "1'", namaNada: 'Panunggul Tinggi', frekuensiHz: 536, pendekatanBarat: 'C5', deviasiCents: 42 },
];

export const TUMBUK_NEM_PELOG: LarasPitchSpec[] = [
  { notasi: '1', namaNada: 'Bem / Panunggul (Ji)', frekuensiHz: 282, pendekatanBarat: 'Db4', deviasiCents: 30 },
  { notasi: '2', namaNada: 'Gulu (Ro)', frekuensiHz: 304, pendekatanBarat: 'D4', deviasiCents: 60 },
  { notasi: '3', namaNada: 'Dhadha (Lu)', frekuensiHz: 332, pendekatanBarat: 'E4', deviasiCents: 13 },
  { notasi: '4', namaNada: 'Pelog (Pat)', frekuensiHz: 390, pendekatanBarat: 'G4', deviasiCents: -9 },
  { notasi: '5', namaNada: 'Lima (Ma)', frekuensiHz: 422, pendekatanBarat: 'Ab4', deviasiCents: 28 },
  { notasi: '6', namaNada: 'Nem (Tumbuk)', frekuensiHz: 463, pendekatanBarat: 'Bb4', deviasiCents: -12 },
  { notasi: '7', namaNada: 'Barang (Pi)', frekuensiHz: 512, pendekatanBarat: 'B4', deviasiCents: 62 },
  { notasi: "1'", namaNada: 'Bem Tinggi', frekuensiHz: 564, pendekatanBarat: 'Db5', deviasiCents: 30 },
];

export function terapkanOktafGamelan(frekuensiDasarHz: number, selisihOktaf: number): number {
  if (selisihOktaf === 0) return frekuensiDasarHz;
  // Turun 1 oktaf (Demung/Slenthem): dibagi 2; Naik 1 oktaf (Peking): dikali 2
  return frekuensiDasarHz * Math.pow(2, selisihOktaf);
}

export function terapkanToleransiEmbat(
  frekuensiHz: number,
  embatHz = 0,
  batasToleransiHz = 30
): number {
  const clampedBatas = Math.min(30, Math.max(10, Math.abs(batasToleransiHz)));
  const offset = Math.max(-clampedBatas, Math.min(clampedBatas, embatHz));
  return Math.max(20, frekuensiHz + offset);
}

export function dapatkanFrekuensiTumbukNem(
  laras: LarasMode,
  notasi: string,
  selisihOktaf = 0,
  embatHz = 0
): number | null {
  if (laras === 'slendro') {
    const item = TUMBUK_NEM_SLENDRO.find((n) => n.notasi === notasi);
    if (!item) return null;
    return terapkanToleransiEmbat(
      terapkanOktafGamelan(item.frekuensiHz, selisihOktaf),
      embatHz,
      30
    );
  }

  if (laras === 'pelog') {
    const item = TUMBUK_NEM_PELOG.find((n) => n.notasi === notasi);
    if (!item) return null;
    return terapkanToleransiEmbat(
      terapkanOktafGamelan(item.frekuensiHz, selisihOktaf),
      embatHz,
      30
    );
  }

  return null;
}
