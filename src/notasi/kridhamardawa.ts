export const KRIDHAMARDAWA_CREDIT =
  'Simbol notasi kepatihan dalam aplikasi ini menggunakan font Kridhamardawa versi 1.0, © 2020 KHP Kridhamardawa Karaton Ngayogyakarta Hadiningrat. Tata letak tombol dan nama simbol mengacu pada Petunjuk Teknis Font Kridhamardawa.';

export type KridhamardawaCategory =
  | 'nada_rendah'
  | 'nada_tengah'
  | 'nada_tinggi'
  | 'plesedan'
  | 'kolotomik'
  | 'kendhang'
  | 'vokal_harga'
  | 'rebab'
  | 'lain_lain';

export interface KridhamardawaSymbol {
  id: string;
  category: KridhamardawaCategory;
  char: string;
  codepoints: string[];
  label: string;
  icons: {
    regular: string;
    bold: string;
  };
}

export const KRIDHAMARDAWA_CATEGORY_LABELS: Record<KridhamardawaCategory, string> = {
  nada_rendah: 'Nada Rendah (Agĕng)',
  nada_tengah: 'Nada Tengah (Sedheng)',
  nada_tinggi: 'Nada Tinggi (Alit)',
  plesedan: 'Plèsèdan',
  kolotomik: 'Kolotomik',
  kendhang: 'Kendhang (28 Pukulan)',
  vokal_harga: 'Vokal & Harga',
  rebab: 'Rebab',
  lain_lain: 'Penanda & Lain-lain',
};

export const KRIDHAMARDAWA_SYMBOLS: readonly KridhamardawaSymbol[] = [
  {
    id: 'nada_oktaf_rendah_1',
    category: 'nada_rendah',
    char: 'q',
    codepoints: ['U+0071'],
    label: 'Nada oktaf rendah 1',
    icons: {
      regular: 'nada_oktaf_rendah_1_regular.ico',
      bold: 'nada_oktaf_rendah_1_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_2',
    category: 'nada_rendah',
    char: 'w',
    codepoints: ['U+0077'],
    label: 'Nada oktaf rendah 2',
    icons: {
      regular: 'nada_oktaf_rendah_2_regular.ico',
      bold: 'nada_oktaf_rendah_2_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_3',
    category: 'nada_rendah',
    char: 'e',
    codepoints: ['U+0065'],
    label: 'Nada oktaf rendah 3',
    icons: {
      regular: 'nada_oktaf_rendah_3_regular.ico',
      bold: 'nada_oktaf_rendah_3_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_4',
    category: 'nada_rendah',
    char: 'r',
    codepoints: ['U+0072'],
    label: 'Nada oktaf rendah 4',
    icons: {
      regular: 'nada_oktaf_rendah_4_regular.ico',
      bold: 'nada_oktaf_rendah_4_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_5',
    category: 'nada_rendah',
    char: 't',
    codepoints: ['U+0074'],
    label: 'Nada oktaf rendah 5',
    icons: {
      regular: 'nada_oktaf_rendah_5_regular.ico',
      bold: 'nada_oktaf_rendah_5_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_6',
    category: 'nada_rendah',
    char: 'y',
    codepoints: ['U+0079'],
    label: 'Nada oktaf rendah 6',
    icons: {
      regular: 'nada_oktaf_rendah_6_regular.ico',
      bold: 'nada_oktaf_rendah_6_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_7',
    category: 'nada_rendah',
    char: 'u',
    codepoints: ['U+0075'],
    label: 'Nada oktaf rendah 7',
    icons: {
      regular: 'nada_oktaf_rendah_7_regular.ico',
      bold: 'nada_oktaf_rendah_7_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_rendah_7_alternatif',
    category: 'nada_rendah',
    char: '8',
    codepoints: ['U+0038'],
    label: 'Nada oktaf rendah 7 alternatif',
    icons: {
      regular: 'nada_oktaf_rendah_7_alternatif_regular.ico',
      bold: 'nada_oktaf_rendah_7_alternatif_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_1',
    category: 'nada_tengah',
    char: '1',
    codepoints: ['U+0031'],
    label: 'Nada oktaf tengah 1',
    icons: {
      regular: 'nada_oktaf_tengah_1_regular.ico',
      bold: 'nada_oktaf_tengah_1_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_2',
    category: 'nada_tengah',
    char: '2',
    codepoints: ['U+0032'],
    label: 'Nada oktaf tengah 2',
    icons: {
      regular: 'nada_oktaf_tengah_2_regular.ico',
      bold: 'nada_oktaf_tengah_2_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_3',
    category: 'nada_tengah',
    char: '3',
    codepoints: ['U+0033'],
    label: 'Nada oktaf tengah 3',
    icons: {
      regular: 'nada_oktaf_tengah_3_regular.ico',
      bold: 'nada_oktaf_tengah_3_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_4',
    category: 'nada_tengah',
    char: '4',
    codepoints: ['U+0034'],
    label: 'Nada oktaf tengah 4',
    icons: {
      regular: 'nada_oktaf_tengah_4_regular.ico',
      bold: 'nada_oktaf_tengah_4_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_5',
    category: 'nada_tengah',
    char: '5',
    codepoints: ['U+0035'],
    label: 'Nada oktaf tengah 5',
    icons: {
      regular: 'nada_oktaf_tengah_5_regular.ico',
      bold: 'nada_oktaf_tengah_5_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_6',
    category: 'nada_tengah',
    char: '6',
    codepoints: ['U+0036'],
    label: 'Nada oktaf tengah 6',
    icons: {
      regular: 'nada_oktaf_tengah_6_regular.ico',
      bold: 'nada_oktaf_tengah_6_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tengah_7',
    category: 'nada_tengah',
    char: '7',
    codepoints: ['U+0037'],
    label: 'Nada oktaf tengah 7',
    icons: {
      regular: 'nada_oktaf_tengah_7_regular.ico',
      bold: 'nada_oktaf_tengah_7_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_1',
    category: 'nada_tinggi',
    char: '!',
    codepoints: ['U+0021'],
    label: 'Nada oktaf tinggi 1',
    icons: {
      regular: 'nada_oktaf_tinggi_1_regular.ico',
      bold: 'nada_oktaf_tinggi_1_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_2',
    category: 'nada_tinggi',
    char: '@',
    codepoints: ['U+0040'],
    label: 'Nada oktaf tinggi 2',
    icons: {
      regular: 'nada_oktaf_tinggi_2_regular.ico',
      bold: 'nada_oktaf_tinggi_2_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_3',
    category: 'nada_tinggi',
    char: '#',
    codepoints: ['U+0023'],
    label: 'Nada oktaf tinggi 3',
    icons: {
      regular: 'nada_oktaf_tinggi_3_regular.ico',
      bold: 'nada_oktaf_tinggi_3_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_4',
    category: 'nada_tinggi',
    char: '$',
    codepoints: ['U+0024'],
    label: 'Nada oktaf tinggi 4',
    icons: {
      regular: 'nada_oktaf_tinggi_4_regular.ico',
      bold: 'nada_oktaf_tinggi_4_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_5',
    category: 'nada_tinggi',
    char: '%',
    codepoints: ['U+0025'],
    label: 'Nada oktaf tinggi 5',
    icons: {
      regular: 'nada_oktaf_tinggi_5_regular.ico',
      bold: 'nada_oktaf_tinggi_5_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_6',
    category: 'nada_tinggi',
    char: '^',
    codepoints: ['U+005E'],
    label: 'Nada oktaf tinggi 6',
    icons: {
      regular: 'nada_oktaf_tinggi_6_regular.ico',
      bold: 'nada_oktaf_tinggi_6_bold.ico',
    },
  },
  {
    id: 'nada_oktaf_tinggi_7',
    category: 'nada_tinggi',
    char: '&',
    codepoints: ['U+0026'],
    label: 'Nada oktaf tinggi 7',
    icons: {
      regular: 'nada_oktaf_tinggi_7_regular.ico',
      bold: 'nada_oktaf_tinggi_7_bold.ico',
    },
  },
  {
    id: 'plesedan_1',
    category: 'plesedan',
    char: 'Q',
    codepoints: ['U+0051'],
    label: 'Plèsèdan 1',
    icons: {
      regular: 'plesedan_1_regular.ico',
      bold: 'plesedan_1_bold.ico',
    },
  },
  {
    id: 'plesedan_2',
    category: 'plesedan',
    char: 'W',
    codepoints: ['U+0057'],
    label: 'Plèsèdan 2',
    icons: {
      regular: 'plesedan_2_regular.ico',
      bold: 'plesedan_2_bold.ico',
    },
  },
  {
    id: 'plesedan_3',
    category: 'plesedan',
    char: 'E',
    codepoints: ['U+0045'],
    label: 'Plèsèdan 3',
    icons: {
      regular: 'plesedan_3_regular.ico',
      bold: 'plesedan_3_bold.ico',
    },
  },
  {
    id: 'plesedan_4',
    category: 'plesedan',
    char: 'R',
    codepoints: ['U+0052'],
    label: 'Plèsèdan 4',
    icons: {
      regular: 'plesedan_4_regular.ico',
      bold: 'plesedan_4_bold.ico',
    },
  },
  {
    id: 'plesedan_5',
    category: 'plesedan',
    char: 'T',
    codepoints: ['U+0054'],
    label: 'Plèsèdan 5',
    icons: {
      regular: 'plesedan_5_regular.ico',
      bold: 'plesedan_5_bold.ico',
    },
  },
  {
    id: 'plesedan_6',
    category: 'plesedan',
    char: 'Y',
    codepoints: ['U+0059'],
    label: 'Plèsèdan 6',
    icons: {
      regular: 'plesedan_6_regular.ico',
      bold: 'plesedan_6_bold.ico',
    },
  },
  {
    id: 'plesedan_7',
    category: 'plesedan',
    char: 'U',
    codepoints: ['U+0055'],
    label: 'Plèsèdan 7',
    icons: {
      regular: 'plesedan_7_regular.ico',
      bold: 'plesedan_7_bold.ico',
    },
  },
  {
    id: 'kenong',
    category: 'kolotomik',
    char: 'n',
    codepoints: ['U+006E'],
    label: 'Kĕnòng',
    icons: {
      regular: 'kenong_regular.ico',
      bold: 'kenong_bold.ico',
    },
  },
  {
    id: 'kempul',
    category: 'kolotomik',
    char: 'p',
    codepoints: ['U+0070'],
    label: 'Kĕmpùl',
    icons: {
      regular: 'kempul_regular.ico',
      bold: 'kempul_bold.ico',
    },
  },
  {
    id: 'kempul_kenong',
    category: 'kolotomik',
    char: 'np',
    codepoints: ['U+006E', 'U+0070'],
    label: 'Kempul Kenong (urutan dua karakter)',
    icons: {
      regular: 'kempul_kenong_regular.ico',
      bold: 'kempul_kenong_bold.ico',
    },
  },
  {
    id: 'kethuk',
    category: 'kolotomik',
    char: '=',
    codepoints: ['U+003D'],
    label: 'Kĕthùk',
    icons: {
      regular: 'kethuk_regular.ico',
      bold: 'kethuk_bold.ico',
    },
  },
  {
    id: 'kempyang',
    category: 'kolotomik',
    char: '-',
    codepoints: ['U+002D'],
    label: 'Kĕmpyang',
    icons: {
      regular: 'kempyang_regular.ico',
      bold: 'kempyang_bold.ico',
    },
  },
  {
    id: 'gong_hageng',
    category: 'kolotomik',
    char: 'g',
    codepoints: ['U+0067'],
    label: 'Gòng Hagĕng',
    icons: {
      regular: 'gong_hageng_regular.ico',
      bold: 'gong_hageng_bold.ico',
    },
  },
  {
    id: 'gong_suwukan_1',
    category: 'kolotomik',
    char: ')',
    codepoints: ['U+0029'],
    label: 'Gòng Suwukan (1)',
    icons: {
      regular: 'gong_suwukan_1_regular.ico',
      bold: 'gong_suwukan_1_bold.ico',
    },
  },
  {
    id: 'gong_suwukan_2',
    category: 'kolotomik',
    char: '(',
    codepoints: ['U+0028'],
    label: 'Gòng Suwukan (2)',
    icons: {
      regular: 'gong_suwukan_2_regular.ico',
      bold: 'gong_suwukan_2_bold.ico',
    },
  },
  {
    id: 'gong_suwukan_3',
    category: 'kolotomik',
    char: 'G',
    codepoints: ['U+0047'],
    label: 'Gòng Suwukan (3)',
    icons: {
      regular: 'gong_suwukan_3_regular.ico',
      bold: 'gong_suwukan_3_bold.ico',
    },
  },
  {
    id: 'kenong_japan',
    category: 'kolotomik',
    char: '+',
    codepoints: ['U+002B'],
    label: 'Kĕnòng Japan',
    icons: {
      regular: 'kenong_japan_regular.ico',
      bold: 'kenong_japan_bold.ico',
    },
  },
  // 28 Simbol Pukulan Kendhang
  {
    id: 'kendhang_dlang_blang',
    category: 'kendhang',
    char: "'",
    codepoints: ['U+0027'],
    label: 'Dlang / Blang',
    icons: {
      regular: 'kendhang_dlang_blang_regular.ico',
      bold: 'kendhang_dlang_blang_bold.ico',
    },
  },
  {
    id: 'kendhang_plak',
    category: 'kendhang',
    char: '"',
    codepoints: ['U+0022'],
    label: 'Plak',
    icons: {
      regular: 'kendhang_plak_regular.ico',
      bold: 'kendhang_plak_bold.ico',
    },
  },
  {
    id: 'kendhang_lang',
    category: 'kendhang',
    char: ';',
    codepoints: ['U+003B'],
    label: 'Lang',
    icons: {
      regular: 'kendhang_lang_regular.ico',
      bold: 'kendhang_lang_bold.ico',
    },
  },
  {
    id: 'kendhang_tlong_trong',
    category: 'kendhang',
    char: ':',
    codepoints: ['U+003A'],
    label: 'Tlòng / Tròng',
    icons: {
      regular: 'kendhang_tlong_trong_regular.ico',
      bold: 'kendhang_tlong_trong_bold.ico',
    },
  },
  {
    id: 'kendhang_tlok',
    category: 'kendhang',
    char: 'b',
    codepoints: ['U+0062'],
    label: 'Tlòk',
    icons: {
      regular: 'kendhang_tlok_regular.ico',
      bold: 'kendhang_tlok_bold.ico',
    },
  },
  {
    id: 'kendhang_dhen',
    category: 'kendhang',
    char: 'B',
    codepoints: ['U+0042'],
    label: 'Dhĕn',
    icons: {
      regular: 'kendhang_dhen_regular.ico',
      bold: 'kendhang_dhen_bold.ico',
    },
  },
  {
    id: 'kendhang_dhah',
    category: 'kendhang',
    char: 'C',
    codepoints: ['U+0043'],
    label: 'Dhah (Agĕng)',
    icons: {
      regular: 'kendhang_dhah_regular.ico',
      bold: 'kendhang_dhah_bold.ico',
    },
  },
  {
    id: 'kendhang_ndang',
    category: 'kendhang',
    char: 'D',
    codepoints: ['U+0044'],
    label: 'Ndang',
    icons: {
      regular: 'kendhang_ndang_regular.ico',
      bold: 'kendhang_ndang_bold.ico',
    },
  },
  {
    id: 'kendhang_hen',
    category: 'kendhang',
    char: 'H',
    codepoints: ['U+0048'],
    label: 'Hĕn',
    icons: {
      regular: 'kendhang_hen_regular.ico',
      bold: 'kendhang_hen_bold.ico',
    },
  },
  {
    id: 'kendhang_tak',
    category: 'kendhang',
    char: 'I',
    codepoints: ['U+0049'],
    label: 'Tak',
    icons: {
      regular: 'kendhang_tak_regular.ico',
      bold: 'kendhang_tak_bold.ico',
    },
  },
  {
    id: 'kendhang_tlung_trung',
    category: 'kendhang',
    char: 'J',
    codepoints: ['U+004A'],
    label: 'Tlung / Trung',
    icons: {
      regular: 'kendhang_tlung_trung_regular.ico',
      bold: 'kendhang_tlung_trung_bold.ico',
    },
  },
  {
    id: 'kendhang_ket',
    category: 'kendhang',
    char: 'K',
    codepoints: ['U+004B'],
    label: 'Kĕt',
    icons: {
      regular: 'kendhang_ket_regular.ico',
      bold: 'kendhang_ket_bold.ico',
    },
  },
  {
    id: 'kendhang_lung',
    category: 'kendhang',
    char: 'L',
    codepoints: ['U+004C'],
    label: 'Lung',
    icons: {
      regular: 'kendhang_lung_regular.ico',
      bold: 'kendhang_lung_bold.ico',
    },
  },
  {
    id: 'kendhang_ndout_ndot',
    category: 'kendhang',
    char: 'm',
    codepoints: ['U+006D'],
    label: 'Ndòut / Ndòt',
    icons: {
      regular: 'kendhang_ndout_ndot_regular.ico',
      bold: 'kendhang_ndout_ndot_bold.ico',
    },
  },
  {
    id: 'kendhang_kret',
    category: 'kendhang',
    char: 'M',
    codepoints: ['U+004D'],
    label: 'Krĕt',
    icons: {
      regular: 'kendhang_kret_regular.ico',
      bold: 'kendhang_kret_bold.ico',
    },
  },
  {
    id: 'kendhang_dlong',
    category: 'kendhang',
    char: 'N',
    codepoints: ['U+004E'],
    label: 'Dlòng',
    icons: {
      regular: 'kendhang_dlong_regular.ico',
      bold: 'kendhang_dlong_bold.ico',
    },
  },
  {
    id: 'kendhang_tong',
    category: 'kendhang',
    char: 'O',
    codepoints: ['U+004F'],
    label: 'Tòng',
    icons: {
      regular: 'kendhang_tong_regular.ico',
      bold: 'kendhang_tong_bold.ico',
    },
  },
  {
    id: 'kendhang_thung',
    category: 'kendhang',
    char: 'P',
    codepoints: ['U+0050'],
    label: 'Thung',
    icons: {
      regular: 'kendhang_thung_regular.ico',
      bold: 'kendhang_thung_bold.ico',
    },
  },
  {
    id: 'kendhang_sut',
    category: 'kendhang',
    char: 'S',
    codepoints: ['U+0053'],
    label: 'Sut',
    icons: {
      regular: 'kendhang_sut_regular.ico',
      bold: 'kendhang_sut_bold.ico',
    },
  },
  {
    id: 'kendhang_trang_tlang',
    category: 'kendhang',
    char: 'A',
    codepoints: ['U+0041'],
    label: 'Trang / Tlang',
    icons: {
      regular: 'kendhang_trang_tlang_regular.ico',
      bold: 'kendhang_trang_tlang_bold.ico',
    },
  },
  {
    id: 'kendhang_dhet',
    category: 'kendhang',
    char: 'v',
    codepoints: ['U+0076'],
    label: 'Dhĕt',
    icons: {
      regular: 'kendhang_dhet_regular.ico',
      bold: 'kendhang_dhet_bold.ico',
    },
  },
  {
    id: 'kendhang_dlok_ndlok',
    category: 'kendhang',
    char: 'V',
    codepoints: ['U+0056'],
    label: 'Dlòng / Ndlòk',
    icons: {
      regular: 'kendhang_dlok_ndlok_regular.ico',
      bold: 'kendhang_dlok_ndlok_bold.ico',
    },
  },
  {
    id: 'kendhang_dhang_dhah',
    category: 'kendhang',
    char: 'X',
    codepoints: ['U+0058'],
    label: 'Dhang / Dhah (Kalìh)',
    icons: {
      regular: 'kendhang_dhang_dhah_regular.ico',
      bold: 'kendhang_dhang_dhah_bold.ico',
    },
  },
  {
    id: 'kendhang_tok',
    category: 'kendhang',
    char: 'Z',
    codepoints: ['U+005A'],
    label: 'Tòk',
    icons: {
      regular: 'kendhang_tok_regular.ico',
      bold: 'kendhang_tok_bold.ico',
    },
  },
  {
    id: 'kendhang_hut',
    category: 'kendhang',
    char: '*',
    codepoints: ['U+002A'],
    label: 'Hut',
    icons: {
      regular: 'kendhang_hut_regular.ico',
      bold: 'kendhang_hut_bold.ico',
    },
  },
  {
    id: 'kendhang_ndong',
    category: 'kendhang',
    char: '_',
    codepoints: ['U+005F'],
    label: 'Ndòng',
    icons: {
      regular: 'kendhang_ndong_regular.ico',
      bold: 'kendhang_ndong_bold.ico',
    },
  },
  {
    id: 'kendhang_ndak_ndag',
    category: 'kendhang',
    char: '{',
    codepoints: ['U+007B'],
    label: 'Ndak / Ndag',
    icons: {
      regular: 'kendhang_ndak_ndag_regular.ico',
      bold: 'kendhang_ndak_ndag_bold.ico',
    },
  },
  {
    id: 'kendhang_teg',
    category: 'kendhang',
    char: '}',
    codepoints: ['U+007D'],
    label: 'Tĕg',
    icons: {
      regular: 'kendhang_teg_regular.ico',
      bold: 'kendhang_teg_bold.ico',
    },
  },
  // Vokal & Harga
  {
    id: 'harga_1_2',
    category: 'vokal_harga',
    char: 'j',
    codepoints: ['U+006A'],
    label: 'Harga ½ Ketukan',
    icons: {
      regular: 'harga_1_2_regular.ico',
      bold: 'harga_1_2_bold.ico',
    },
  },
  {
    id: 'harga_1_4',
    category: 'vokal_harga',
    char: 'k',
    codepoints: ['U+006B'],
    label: 'Harga ¼ Ketukan',
    icons: {
      regular: 'harga_1_4_regular.ico',
      bold: 'harga_1_4_bold.ico',
    },
  },
  {
    id: 'harga_1_8',
    category: 'vokal_harga',
    char: 'l',
    codepoints: ['U+006C'],
    label: 'Harga ⅛ Ketukan',
    icons: {
      regular: 'harga_1_8_regular.ico',
      bold: 'harga_1_8_bold.ico',
    },
  },
  {
    id: 'lengkung_buka',
    category: 'vokal_harga',
    char: 'z',
    codepoints: ['U+007A'],
    label: 'Lengkung buka (Vokal)',
    icons: {
      regular: 'lengkung_buka_regular.ico',
      bold: 'lengkung_buka_bold.ico',
    },
  },
  {
    id: 'lengkung_tutup',
    category: 'vokal_harga',
    char: 'c',
    codepoints: ['U+0063'],
    label: 'Lengkung tutup (Vokal)',
    icons: {
      regular: 'lengkung_tutup_regular.ico',
      bold: 'lengkung_tutup_bold.ico',
    },
  },
  {
    id: 'garis_bawah_vokal',
    category: 'vokal_harga',
    char: 'x',
    codepoints: ['U+0078'],
    label: 'Garis bawah vokal',
    icons: {
      regular: 'garis_bawah_vokal_regular.ico',
      bold: 'garis_bawah_vokal_bold.ico',
    },
  },
  {
    id: 'gregel',
    category: 'vokal_harga',
    char: '`',
    codepoints: ['U+0060'],
    label: 'Grĕgĕl',
    icons: {
      regular: 'gregel_regular.ico',
      bold: 'gregel_bold.ico',
    },
  },
  {
    id: 'jeda_vokal',
    category: 'vokal_harga',
    char: ',',
    codepoints: ['U+002C'],
    label: 'Jeda vokal / Napas',
    icons: {
      regular: 'jeda_vokal_regular.ico',
      bold: 'jeda_vokal_bold.ico',
    },
  },
  // Rebab
  {
    id: 'kosok_maju',
    category: 'rebab',
    char: '?',
    codepoints: ['U+003F'],
    label: 'Kòsòk maju',
    icons: {
      regular: 'kosok_maju_regular.ico',
      bold: 'kosok_maju_bold.ico',
    },
  },
  {
    id: 'kosok_mundur',
    category: 'rebab',
    char: '|',
    codepoints: ['U+007C'],
    label: 'Kòsòk mundùr',
    icons: {
      regular: 'kosok_mundur_regular.ico',
      bold: 'kosok_mundur_bold.ico',
    },
  },
  // Lain-lain / Penanda
  {
    id: 'suwuk',
    category: 'lain_lain',
    char: 'f',
    codepoints: ['U+0066'],
    label: 'Suwùk (Penutup)',
    icons: {
      regular: 'suwuk_regular.ico',
      bold: 'suwuk_bold.ico',
    },
  },
  {
    id: 'wiwitan',
    category: 'lain_lain',
    char: 's',
    codepoints: ['U+0073'],
    label: 'Wiwitan (Awal)',
    icons: {
      regular: 'wiwitan_regular.ico',
      bold: 'wiwitan_bold.ico',
    },
  },
  {
    id: 'andhegan',
    category: 'lain_lain',
    char: 'a',
    codepoints: ['U+0061'],
    label: 'Andhĕgan (Jeda)',
    icons: {
      regular: 'andhegan_regular.ico',
      bold: 'andhegan_bold.ico',
    },
  },
  {
    id: 'kembali_ke_tanda',
    category: 'lain_lain',
    char: 'o',
    codepoints: ['U+006F'],
    label: 'Kembali ke tanda',
    icons: {
      regular: 'kembali_ke_tanda_regular.ico',
      bold: 'kembali_ke_tanda_bold.ico',
    },
  },
  {
    id: 'diperlambat',
    category: 'lain_lain',
    char: 'd',
    codepoints: ['U+0064'],
    label: 'Diperlambat',
    icons: {
      regular: 'diperlambat_regular.ico',
      bold: 'diperlambat_bold.ico',
    },
  },
  {
    id: 'dipercepat',
    category: 'lain_lain',
    char: 'h',
    codepoints: ['U+0068'],
    label: 'Dipercepat',
    icons: {
      regular: 'dipercepat_regular.ico',
      bold: 'dipercepat_bold.ico',
    },
  },
  {
    id: 'garis_pemisah',
    category: 'lain_lain',
    char: 'i',
    codepoints: ['U+0069'],
    label: 'Garis pemisah',
    icons: {
      regular: 'garis_pemisah_regular.ico',
      bold: 'garis_pemisah_bold.ico',
    },
  },
  {
    id: 'menuju_ke',
    category: 'lain_lain',
    char: '<',
    codepoints: ['U+003C'],
    label: 'Menuju ke (⇒)',
    icons: {
      regular: 'menuju_ke_regular.ico',
      bold: 'menuju_ke_bold.ico',
    },
  },
  {
    id: 'alternatif',
    category: 'lain_lain',
    char: '>',
    codepoints: ['U+003E'],
    label: 'Alternatif (⇘)',
    icons: {
      regular: 'alternatif_regular.ico',
      bold: 'alternatif_bold.ico',
    },
  },
  {
    id: 'ulang_buka',
    category: 'lain_lain',
    char: '[',
    codepoints: ['U+005B'],
    label: 'Ulang buka ([)',
    icons: {
      regular: 'ulang_buka_regular.ico',
      bold: 'ulang_buka_bold.ico',
    },
  },
  {
    id: 'ulang_tutup',
    category: 'lain_lain',
    char: ']',
    codepoints: ['U+005D'],
    label: 'Ulang tutup (])',
    icons: {
      regular: 'ulang_tutup_regular.ico',
      bold: 'ulang_tutup_bold.ico',
    },
  },
  {
    id: 'geter_nitir',
    category: 'lain_lain',
    char: '~',
    codepoints: ['U+007E'],
    label: 'Gĕtĕr / Nitìr',
    icons: {
      regular: 'geter_nitir_regular.ico',
      bold: 'geter_nitir_bold.ico',
    },
  },
] as const;

export function getKridhamardawaSymbolsByCategory(
  category: KridhamardawaCategory
): KridhamardawaSymbol[] {
  return KRIDHAMARDAWA_SYMBOLS.filter((s) => s.category === category);
}

export function findKridhamardawaSymbol(idOrChar: string): KridhamardawaSymbol | undefined {
  return KRIDHAMARDAWA_SYMBOLS.find((s) => s.id === idOrChar || s.char === idOrChar);
}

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
  { kode: 'plak', karakterFont: '"', label: 'Plak', tombol: "Shift+'" },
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
