export const KRIDHAMARDAWA_CREDIT =
  'Simbol notasi kepatihan dalam aplikasi ini menggunakan font Kridhamardawa versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Tata letak tombol dan nama simbol mengacu pada Petunjuk Teknis Font Kridhamardawa.';

export interface SymbolDescriptor {
  kode: string;
  karakterFont: string;
  label: string;
  tombol: string;
  posisi?: string;
  keterangan?: string;
}

export const KOLOTOMIK_SYMBOLS: SymbolDescriptor[] = [
  { kode: 'N', karakterFont: 'n', label: 'Kĕnòng', tombol: 'N', posisi: 'atas nada' },
  { kode: 'P', karakterFont: 'p', label: 'Kĕmpùl', tombol: 'P', posisi: 'atas nada' },
  { kode: '=', karakterFont: '=', label: 'Kĕthùk', tombol: '=', posisi: 'atas nada' },
  { kode: '-', karakterFont: '-', label: 'Kĕmpyang', tombol: '-', posisi: 'atas nada' },
  { kode: 'G', karakterFont: 'g', label: 'Gòng Hagĕng', tombol: 'G', posisi: 'mengitari nada' },
  { kode: 'S0', karakterFont: ')', label: 'Gòng Suwukan (1)', tombol: 'Shift+0', posisi: 'sisi kanan nada' },
  { kode: 'S9', karakterFont: '(', label: 'Gòng Suwukan (2)', tombol: 'Shift+9', posisi: 'mengitari nada' },
  { kode: 'SG', karakterFont: 'G', label: 'Gòng Suwukan (3)', tombol: 'Shift+G', posisi: 'dua lengkung' },
  { kode: 'SJ', karakterFont: '+', label: 'Kĕnòng Japan', tombol: 'Shift+=', posisi: 'atas nada' },
];

export const HARGA_SYMBOLS: SymbolDescriptor[] = [
  { kode: 'J', karakterFont: 'j', label: '½ Ketukan', tombol: 'J', keterangan: 'Ligature tanda harga ½' },
  { kode: 'K', karakterFont: 'k', label: '¼ Ketukan', tombol: 'K', keterangan: 'Ligature tanda harga ¼' },
  { kode: 'L', karakterFont: 'l', label: '⅛ Ketukan', tombol: 'L', keterangan: 'Ligature tanda harga ⅛' },
  { kode: 'U2', karakterFont: 'l', label: '1/16 Ketukan (Angka)', tombol: 'Alt+_', keterangan: 'Garis bawah ganda not angka' },
];

export const VOKAL_SYMBOLS: SymbolDescriptor[] = [
  { kode: 'Z', karakterFont: 'z', label: 'Lengkung buka', tombol: 'Z', posisi: 'bawah nada' },
  { kode: 'C', karakterFont: 'c', label: 'Lengkung tutup', tombol: 'C', posisi: 'bawah nada' },
  { kode: 'X', karakterFont: 'x', label: 'Garis bawah vokal', tombol: 'X', posisi: 'bawah nada' },
  { kode: '`', karakterFont: '`', label: 'Grĕgĕl', tombol: '`', posisi: 'bawah nada' },
  { kode: ',', karakterFont: ',', label: 'Jeda vokal', tombol: ',', posisi: 'bawah nada' },
];

export const REBAB_SYMBOLS: SymbolDescriptor[] = [
  { kode: 'KM', karakterFont: '?', label: 'Kòsòk maju', tombol: 'Shift+/', posisi: 'atas nada' },
  { kode: 'KD', karakterFont: '|', label: 'Kòsòk mundùr', tombol: 'Shift+\\', posisi: 'atas nada' },
];

export const PENANDA_SYMBOLS: SymbolDescriptor[] = [
  { kode: 'F', karakterFont: 'f', label: 'Suwùk', tombol: 'F', keterangan: 'Penutupan (swk)' },
  { kode: 'S', karakterFont: 's', label: 'Wiwitan', tombol: 'S', keterangan: 'Penanda awal' },
  { kode: 'A', karakterFont: 'a', label: 'Andhĕgan', tombol: 'A', keterangan: 'Jeda / andhĕgan' },
  { kode: 'O', karakterFont: 'o', label: 'Kembali ke tanda', tombol: 'O', keterangan: 'Lompat balik' },
  { kode: 'D', karakterFont: 'd', label: 'Diperlambat', tombol: 'D', keterangan: 'Tempo bertahap turun' },
  { kode: 'H', karakterFont: 'h', label: 'Dipercepat', tombol: 'H', keterangan: 'Tempo bertahap naik' },
  { kode: 'I', karakterFont: 'i', label: 'Garis pemisah', tombol: 'I', keterangan: 'Pemisah notasi' },
  { kode: 'MENUJU', karakterFont: '<', label: 'Menuju ke (⇒)', tombol: 'Shift+,' },
  { kode: 'ALT', karakterFont: '>', label: 'Alternatif (⇘)', tombol: 'Shift+.' },
  { kode: 'ULANG-BUKA', karakterFont: '[', label: 'Ulang buka ([)', tombol: '[' },
  { kode: 'ULANG-TUTUP', karakterFont: ']', label: 'Ulang tutup (])', tombol: ']' },
  { kode: 'GETER', karakterFont: '~', label: 'Gĕtĕr / Nitìr', tombol: 'Shift+`' },
];

// 28 pukulan kendhang dari Petunjuk Teknis Font Kridhamardawa hlm. 12–13
export const KENDHANG_STROKES: SymbolDescriptor[] = [
  { kode: 'dlang', karakterFont: "'", label: 'Dlang / Blang', tombol: "'" },
  { kode: 'plak', karakterFont: '"', label: 'Plak', tombol: 'Shift+\'' },
  { kode: 'lang', karakterFont: ';', label: 'Lang', tombol: ';' },
  { kode: 'tlong', karakterFont: ':', label: 'Tlòng / Tròng', tombol: 'Shift+;' },
  { kode: 'tlok', karakterFont: 'b', label: 'Tlòk', tombol: 'B' },
  { kode: 'dhen', karakterFont: 'B', label: 'Dhĕn', tombol: 'Shift+B' },
  { kode: 'dhah', karakterFont: 'C', label: 'Dhah (Agĕng)', tombol: 'Shift+C' },
  { kode: 'ndang', karakterFont: 'D', label: 'Ndang', tombol: 'Shift+D' },
  { kode: 'hen', karakterFont: 'H', label: 'Hĕn', tombol: 'Shift+H' },
  { kode: 'tak', karakterFont: 'I', label: 'Tak', tombol: 'Shift+I' },
  { kode: 'tlung', karakterFont: 'J', label: 'Tlung / Trung', tombol: 'Shift+J' },
  { kode: 'ket', karakterFont: 'K', label: 'Kĕt', tombol: 'Shift+K' },
  { kode: 'lung', karakterFont: 'L', label: 'Lung', tombol: 'Shift+L' },
  { kode: 'ndout', karakterFont: 'm', label: 'Ndòut / Ndòt', tombol: 'M' },
  { kode: 'kret', karakterFont: 'M', label: 'Krĕt', tombol: 'Shift+M' },
  { kode: 'dlong', karakterFont: 'N', label: 'Dlòng', tombol: 'Shift+N' },
  { kode: 'tong', karakterFont: 'O', label: 'Tòng', tombol: 'Shift+O' },
  { kode: 'thung', karakterFont: 'P', label: 'Thung', tombol: 'Shift+P' },
  { kode: 'sut', karakterFont: 'S', label: 'Sut', tombol: 'Shift+S' },
  { kode: 'trang', karakterFont: 'A', label: 'Trang / Tlang', tombol: 'Shift+A' },
  { kode: 'dhet', karakterFont: 'v', label: 'Dhĕt', tombol: 'V' },
  { kode: 'ndlok', karakterFont: 'V', label: 'Dlòng / Ndlòk', tombol: 'Shift+V' },
  { kode: 'dhang', karakterFont: 'X', label: 'Dhang / Dhah (Kalìh)', tombol: 'Shift+X' },
  { kode: 'tok', karakterFont: 'Z', label: 'Tòk', tombol: 'Shift+Z' },
  { kode: 'hut', karakterFont: '*', label: 'Hut', tombol: 'Shift+8' },
  { kode: 'ndong', karakterFont: '_', label: 'Ndòng', tombol: 'Shift+-' },
  { kode: 'ndak', karakterFont: '{', label: 'Ndak / Ndag', tombol: 'Shift+[' },
  { kode: 'teg', karakterFont: '}', label: 'Tĕg', tombol: 'Shift+]' },
];

export const ALL_SYMBOLS_LOOKUP: SymbolDescriptor[] = [
  ...KOLOTOMIK_SYMBOLS,
  ...HARGA_SYMBOLS,
  ...VOKAL_SYMBOLS,
  ...REBAB_SYMBOLS,
  ...PENANDA_SYMBOLS,
  ...KENDHANG_STROKES,
];

const MOD_TO_FONT_CHAR: Record<string, string> = {
  N: 'n',
  P: 'p',
  G: 'g',
  '=': '=',
  '-': '-',
  S0: ')',
  S9: '(',
  SG: 'G',
  SJ: '+',
  J: 'j',
  K: 'k',
  L: 'l',
  U2: 'l',
  Z: 'z',
  C: 'c',
  X: 'x',
  '`': '`',
  ',': ',',
  F: 'f',
  S: 's',
  A: 'a',
  O: 'o',
  D: 'd',
  H: 'h',
  I: 'i',
  MENUJU: '<',
  ALT: '>',
  'ULANG-BUKA': '[',
  'ULANG-TUTUP': ']',
  GETER: '~',
  KM: '?',
  KD: '|',
};

export const PLESEDAN_FONT_CHARS: Record<number, string> = {
  1: 'Q',
  2: 'W',
  3: 'E',
  4: 'R',
  5: 'T',
  6: 'Y',
  7: 'U',
};

export function getPlesedanFontChar(degree: number | '' | undefined): string {
  if (!degree) return '';
  return PLESEDAN_FONT_CHARS[degree] ?? '';
}

export function mapModToKridhamardawaChar(modCode: string): string {
  return MOD_TO_FONT_CHAR[modCode] ?? modCode;
}

export function getKendhangFontChar(kode: string): string {
  const found = KENDHANG_STROKES.find((s) => s.kode === kode);
  return found ? found.karakterFont : kode;
}
