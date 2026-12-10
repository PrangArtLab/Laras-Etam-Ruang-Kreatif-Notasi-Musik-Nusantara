import { Cell, Gatra, Laras, Score, Token } from './types';
import { createDefaultEngravingRules, createEmptyGatra, createInstrumentTrack, genId } from './migration';
import { DEFAULT_TIME_SIGNATURE, parseTimeSignatureString } from './timeSignature';
import { createDefaultMidiConfig } from '../notasi/midiInstruments';

function note(
  derajat: 1 | 2 | 3 | 4 | 5 | 6 | 7,
  oktaf: -2 | -1 | 0 | 1 | 2 = 0,
  mod: string[] = [],
  plesedan: Token['plesedan'] = '',
  extra: Partial<Token> = {}
): Token {
  return {
    tipe: 'nada',
    derajat,
    oktaf,
    ...(mod.length > 0 ? { mod } : {}),
    ...(plesedan ? { plesedan } : {}),
    ...extra,
  };
}

function sela(mod: string[] = []): Token {
  return {
    tipe: 'sela',
    ...(mod.length > 0 ? { mod } : {}),
  };
}

function makeGatra(
  nomor: number,
  tokens: Array<Token | null>,
  lirikList?: string[],
  chordList?: string[]
): Gatra {
  const sel: Cell[] = tokens.map((tok, idx) => ({
    id: genId('sel'),
    posisi: idx,
    lapisan: { 1: tok ?? null },
    ...(lirikList?.[idx] ? { lirik: lirikList[idx] } : {}),
    ...(chordList?.[idx] ? { simbolAkor: chordList[idx] } : {}),
  }));
  return {
    id: genId('gatra'),
    nomor,
    sel,
  };
}

export interface ScorePreset {
  id: string;
  nama: string;
  deskripsi: string;
  laras: Laras;
  bentuk: string;
  create: () => Score;
}

function createRajaManggala(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Ladrang Råjå Manggålå',
    pengarang: 'Tradisi Karawitan Ngayogyakarta (Hlm. 19–20)',
    sumber: 'Petunjuk Teknis Font Kridhamardawa',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 66,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Ladrang',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Bukå',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              makeGatra(1, [sela(), note(1, 0), note(2, 0), note(3, 0)]),
              makeGatra(2, [note(5, 0), note(3, 0), note(2, 0), note(1, 0)]),
              makeGatra(3, [note(6, 0), note(5, 0), note(3, 0), note(2, 0)]),
              makeGatra(4, [note(5, 0), note(6, 0), note(5, 0), note(3, 0, ['G', 'N'])]),
            ],
          },
        ],
      },
      {
        id: genId('bagian'),
        label: 'Umpak',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              makeGatra(5, [note(2, 0, ['ULANG-BUKA']), note(1, 0), note(2, 0), note(6, -1)]),
              makeGatra(6, [note(2, 0), note(1, 0), note(2, 0), note(3, 0, ['P'])]),
              makeGatra(7, [note(5, 0), note(3, 0), note(2, 0), note(1, 0)]),
              makeGatra(8, [note(6, -1), note(5, -1), note(3, -1), note(2, -1, ['N', 'ULANG-TUTUP'])]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createKosong(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Partitur Baru',
    pengarang: '',
    sumber: '',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 60,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Ladrang',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Bukå',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              createEmptyGatra(1),
              createEmptyGatra(2),
              createEmptyGatra(3),
              createEmptyGatra(4),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createPrabuMataram(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Ladrang Prabu Mataram',
    pengarang: 'Tradisi Karawitan (Hlm. 21)',
    sumber: 'Petunjuk Teknis Font Kridhamardawa',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'slendro',
    sistemNada: 'slendro',
    pathet: 'sanga',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 62,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Ladrang',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Bukå',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              makeGatra(1, [sela(), note(6, 0), note(5, 0), note(3, 0)]),
              makeGatra(2, [note(2, 0), note(3, 0), note(2, 0), note(1, 0)]),
              makeGatra(3, [note(2, 0), note(1, 0), note(6, -1), note(5, -1)]),
              makeGatra(4, [note(1, 0), note(6, -1), note(5, -1), note(5, 0, ['G', 'N'])]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createMijilWedharingtyas(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Ketawang Mijil Wedharingtyas',
    pengarang: 'Sekar Macapat / Ketawang (Hlm. 37)',
    sumber: 'Petunjuk Teknis Font Kridhamardawa',
    notasi: 'ganda',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 58,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Ketawang',
      gatraPerKenong: 2,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Umpak',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              makeGatra(1, [note(3, 0), note(5, 0), note(6, 0), note(5, 0)]),
              makeGatra(2, [note(3, 0), note(2, 0), note(1, 0), note(6, -1, ['N'])]),
              makeGatra(3, [note(2, 0), note(3, 0), note(5, 0), note(6, 0, ['P'])]),
              makeGatra(4, [note(5, 0), note(3, 0), note(2, 0), note(1, 0, ['G', 'N'])]),
            ],
          },
          {
            id: genId('inst'),
            jenis: 'vokal',
            label: 'Vokal / Cakepan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('vokal'),
            gatra: [
              makeGatra(
                1,
                [note(3, 0), note(5, 0), note(6, 0), note(5, 0)],
                ['Mi-', 'jil', 'sih-', 'ing']
              ),
              makeGatra(
                2,
                [note(3, 0), note(2, 0), note(1, 0), note(6, -1)],
                ['we-', 'dhar-', 'ing', 'tyas']
              ),
              makeGatra(3, [sela(), sela(), sela(), sela()]),
              makeGatra(4, [sela(), sela(), sela(), sela()]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createLancaran(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Lancaran Kebogiro (Contoh Struktur)',
    pengarang: 'Tradisi Karawitan',
    sumber: '',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'barang',
    irama: 'I',
    nadaDasar: 'D4',
    tempo: 92,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Lancaran',
      gatraPerKenong: 1,
      gatraPerKempul: 1,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Umpak',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'balungan',
            label: 'Balungan',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('balungan'),
            gatra: [
              makeGatra(1, [note(7, 0), note(5, 0), note(7, 0), note(6, 0, ['N'])]),
              makeGatra(2, [note(7, 0), note(5, 0), note(7, 0), note(6, 0, ['P', 'N'])]),
              makeGatra(3, [note(3, 0), note(2, 0), note(3, 0), note(2, 0, ['P', 'N'])]),
              makeGatra(4, [note(7, 0), note(6, 0), note(5, 0), note(3, 0, ['G', 'N'])]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createPaduanSuara34(): Score {
  const now = new Date().toISOString();
  const spec = parseTimeSignatureString('3/4');
  const rules = createDefaultEngravingRules();
  rules.tampilkanHeaderPathet = false;
  rules.tampilkanKreditFont = false;
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Senandung Mahakam (Not Angka 3/4)',
    subjudul: 'Aransemen Vokal & Piano Akustik',
    pengarang: 'Aransemen Laras Etam Studio',
    sumber: 'Repertoar Paduan Suara Nusantara',
    notasi: 'angka',
    inputAktif: 'angka',
    laras: 'pelog',
    sistemNada: 'diatonis_umum',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'C4',
    tempo: 78,
    birama: '3/4',
    biramaSpec: spec,
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Bebas',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: rules,
    bagian: [
      {
        id: genId('bagian'),
        label: 'Bait 1',
        sistemNada: 'diatonis_umum',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'vokal',
            label: 'Sopran / Melodi',
            notasiTampil: 'angka',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('vokal'),
            gatra: [
              makeGatra(
                1,
                [note(3, 0), note(4, 0, [], '', { kromatik: 'naik' }), note(5, 0)],
                ['A-', 'lir', 'su-'],
                ['C', '', 'G/B']
              ),
              makeGatra(
                2,
                [note(6, 0), note(5, 0, ['J']), note(3, 0, ['J'])],
                ['ngai', 'te-', 'nang'],
                ['Am', '', '']
              ),
              makeGatra(
                3,
                [note(4, 0), note(3, 0), note(2, 0)],
                ['da-', 'ri', 'hu-'],
                ['F', '', 'G']
              ),
              makeGatra(
                4,
                [note(1, 0), sela(), sela()],
                ['lu', '_', ''],
                ['C', '', '']
              ),
            ],
          },
          {
            id: genId('inst'),
            jenis: 'piano',
            label: 'Piano Akustik',
            notasiTampil: 'angka',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('piano'),
            gatra: [
              makeGatra(1, [note(1, -1), note(3, 0), note(5, 0)]),
              makeGatra(2, [note(6, -1), note(1, 0), note(3, 0)]),
              makeGatra(3, [note(4, -1), note(6, -1), note(2, 0)]),
              makeGatra(4, [note(1, -1), note(5, -1), note(1, 0)]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createTingkilanKutai(): Score {
  const now = new Date().toISOString();
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Tingkilan Tepian Kutai (Kepatihan Fleksibel)',
    subjudul: 'Tradisi Kutai & Kalimantan Timur',
    pengarang: 'Rekonstruksi Ansambel Gaus Kutai',
    sumber: 'Katalog Nusantara Laras Etam',
    notasi: 'ganda',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'nem',
    irama: 'I',
    nadaDasar: 'D4',
    tempo: 96,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Bebas',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Pembuka Gambus',
        irama: 'I',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'gaus_kutai',
            label: 'Gaus Kutai',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('gaus_kutai'),
            gatra: [
              makeGatra(1, [note(1, 0), note(3, 0), note(5, 0), note(6, 0)]),
              makeGatra(2, [note(5, 0), note(3, 0), note(2, 0), note(1, 0)]),
            ],
          },
          {
            id: genId('inst'),
            jenis: 'piul',
            label: 'Piul (Biola Kutai)',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('piul'),
            gatra: [
              makeGatra(1, [note(5, 0), note(6, 0), note(5, 0), note(3, 0)]),
              makeGatra(2, [note(2, 0), note(3, 0), note(1, 0), note(6, -1)]),
            ],
          },
          {
            id: genId('inst'),
            jenis: 'ketipung_kutai',
            label: 'Ketipung Kutai',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('ketipung_kutai'),
            gatra: [
              makeGatra(1, [
                { tipe: 'kendhang', kode: 'tak' },
                { tipe: 'kendhang', kode: 'ndang' },
                { tipe: 'kendhang', kode: 'tak' },
                { tipe: 'kendhang', kode: 'dhah' },
              ]),
              makeGatra(2, [
                { tipe: 'kendhang', kode: 'ket' },
                { tipe: 'kendhang', kode: 'ndang' },
                { tipe: 'kendhang', kode: 'tak' },
                { tipe: 'kendhang', kode: 'dlang' },
              ]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createGongKebyarBali(): Score {
  const now = new Date().toISOString();
  const trackJegogan = createInstrumentTrack('jegogan', 2, 4);
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Kotekan Polos-Sangsih (Gamelan Bali)',
    subjudul: 'Ugal, Pemade & Jegogan',
    pengarang: 'Contoh Ansambel Bali',
    sumber: 'Laras Etam Studio',
    notasi: 'kepatihan',
    inputAktif: 'kepatihan',
    laras: 'pelog',
    sistemNada: 'pelog',
    pathet: 'lima',
    irama: 'I',
    nadaDasar: 'E4',
    tempo: 112,
    birama: '4/4',
    biramaSpec: { ...DEFAULT_TIME_SIGNATURE },
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Bebas',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Pengawak',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'pemade_polos',
            label: 'Pemade Polos',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('pemade_polos'),
            gatra: [
              makeGatra(1, [note(1, 0), note(2, 0), note(3, 0), note(5, 0)]),
              makeGatra(2, [note(3, 0), note(2, 0), note(1, 0), note(7, -1)]),
            ],
          },
          {
            id: genId('inst'),
            jenis: 'pemade_sangsih',
            label: 'Pemade Sangsih',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('pemade_sangsih'),
            gatra: [
              makeGatra(1, [note(3, 0), note(5, 0), note(6, 0), note(7, 0)]),
              makeGatra(2, [note(5, 0), note(3, 0), note(2, 0), note(1, 0)]),
            ],
          },
          {
            ...trackJegogan,
            gatra: [
              makeGatra(1, [note(1, 0), sela(), note(3, 0), sela()]),
              makeGatra(2, [note(3, 0), sela(), note(1, 0), note(7, -1, ['G'])]),
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

function createTwinkleNotAngka(): Score {
  const now = new Date().toISOString();
  const ext = (): Token => ({ tipe: 'perpanjangan' });
  return {
    id: genId('score'),
    versi: 3,
    judul: 'Twinkle, Twinkle, Little Star',
    subjudul: 'Contoh Lagu Not Angka 4/4 (1 = C · Diatonik Mayor)',
    pengarang: 'Lagu Rakyat (Jane Taylor / Mozart)',
    sumber: 'Koleksi Contoh Pembelajaran Not Angka',
    notasi: 'angka',
    inputAktif: 'angka',
    laras: 'pelog',
    sistemNada: 'diatonis_umum',
    pathet: 'nem',
    irama: '',
    nadaDasar: 'C4',
    tandaKunci: { jumlah: 0, jenis: 'natural' },
    modeTonic: 'mayor',
    tempo: 100,
    tempoIstilah: 'Allegretto',
    birama: '4/4',
    biramaSpec: parseTimeSignatureString('4/4'),
    gatraPerBaris: 4,
    kertas: 'A4',
    orientasi: 'portrait',
    marginMm: 15,
    tampilkanHeaderCetak: true,
    tampilkanNomorHalaman: true,
    bentukGendhing: {
      nama: 'Not Angka',
      gatraPerKenong: 4,
      gatraPerKempul: 2,
      gatraPerKethuk: 1,
    },
    aturanUkiran: createDefaultEngravingRules(),
    bagian: [
      {
        id: genId('bagian'),
        label: 'Lagu Utama',
        sistemNada: 'diatonis_umum',
        instrumen: [
          {
            id: genId('inst'),
            jenis: 'vokal',
            label: 'Melodi Vokal',
            notasiTampil: 'angka',
            lapisanAktif: 1,
            midiConfig: createDefaultMidiConfig('piano'),
            gatra: [
              makeGatra(
                1,
                [note(1, 0, [], '', { dinamik: 'mf' }), note(1, 0), note(5, 0), note(5, 0)],
                ['Twin-', 'kle,', 'twin-', 'kle,'],
                ['C', '', '', '']
              ),
              makeGatra(
                2,
                [note(6, 0), note(6, 0), note(5, 0), ext()],
                ['lit-', 'tle', 'star,', '_'],
                ['F', '', 'C', '']
              ),
              makeGatra(
                3,
                [note(4, 0), note(4, 0), note(3, 0), note(3, 0)],
                ['How', 'I', 'won-', 'der'],
                ['Dm', '', 'C', '']
              ),
              makeGatra(
                4,
                [note(2, 0), note(2, 0), note(1, 0), ext()],
                ['what', 'you', 'are!', '_'],
                ['G7', '', 'C', '']
              ),
              makeGatra(
                5,
                [note(5, 0), note(5, 0), note(4, 0), note(4, 0)],
                ['Up', 'a-', 'bove', 'the'],
                ['C', '', 'F', '']
              ),
              makeGatra(
                6,
                [note(3, 0), note(3, 0), note(2, 0), ext()],
                ['world', 'so', 'high,', '_'],
                ['C', '', 'G', '']
              ),
              makeGatra(
                7,
                [note(5, 0), note(5, 0), note(4, 0), note(4, 0)],
                ['Like', 'a', 'dia-', 'mond'],
                ['C', '', 'F', '']
              ),
              makeGatra(
                8,
                [note(3, 0), note(3, 0), note(2, 0), ext()],
                ['in', 'the', 'sky.', '_'],
                ['C', '', 'G', '']
              ),
              makeGatra(
                9,
                [note(1, 0), note(1, 0), note(5, 0), note(5, 0)],
                ['Twin-', 'kle,', 'twin-', 'kle,'],
                ['C', '', '', '']
              ),
              makeGatra(
                10,
                [note(6, 0), note(6, 0), note(5, 0), ext()],
                ['lit-', 'tle', 'star,', '_'],
                ['F', '', 'C', '']
              ),
              makeGatra(
                11,
                [note(4, 0), note(4, 0), note(3, 0), note(3, 0)],
                ['How', 'I', 'won-', 'der'],
                ['Dm', '', 'C', '']
              ),
              {
                ...makeGatra(
                  12,
                  [note(2, 0), note(2, 0), note(1, 0, [], '', { ekspresi: 'fermata' }), ext()],
                  ['what', 'you', 'are.', '_'],
                  ['G7', '', 'C', '']
                ),
                garisBirama: 'ganda',
              },
            ],
          },
        ],
      },
    ],
    dibuat: now,
    diperbarui: now,
  };
}

export const BUILTIN_PRESETS: ScorePreset[] = [
  {
    id: 'twinkle-not-angka',
    nama: 'Twinkle Twinkle Little Star (Not Angka 4/4)',
    deskripsi: 'Contoh lagu Not Angka 1 = C Diatonik Mayor lengkap dengan akor dan lirik.',
    laras: 'pelog',
    bentuk: 'Not Angka 4/4',
    create: createTwinkleNotAngka,
  },
  {
    id: 'raja-manggala',
    nama: 'Ladrang Råjå Manggålå',
    deskripsi: 'Contoh resmi Pélog Nem (Hlm. 19–20) dengan Bukå & Umpak.',
    laras: 'pelog',
    bentuk: 'Ladrang',
    create: createRajaManggala,
  },
  {
    id: 'kosong',
    nama: 'Partitur Kosong',
    deskripsi: 'Mulai menulis dari lembar 4 gatra kosong.',
    laras: 'pelog',
    bentuk: 'Bebas',
    create: createKosong,
  },
  {
    id: 'paduan-suara-34',
    nama: 'Not Angka 3/4 · Paduan Suara & Piano',
    deskripsi: 'Diatonis Umum 3/4 dengan simbol akor, kromatik, beaming ritme, & lirik inline.',
    laras: 'pelog',
    bentuk: '3/4 Diatonis',
    create: createPaduanSuara34,
  },
  {
    id: 'tingkilan-kutai',
    nama: 'Tingkilan Kutai (Gaus, Piul, Ketipung)',
    deskripsi: 'Tradisi Kutai & Kalimantan Timur dalam notasi ganda Kepatihan & Angka.',
    laras: 'pelog',
    bentuk: 'Kutai / Kaltim',
    create: createTingkilanKutai,
  },
  {
    id: 'gong-kebyar-bali',
    nama: 'Kotekan Bali (Pemade Polos & Sangsih)',
    deskripsi: 'Ansambel Gamelan Bali dengan efek ombak shimmer & Jegogan.',
    laras: 'pelog',
    bentuk: 'Gamelan Bali',
    create: createGongKebyarBali,
  },
  {
    id: 'prabu-mataram',
    nama: 'Ladrang Prabu Mataram',
    deskripsi: 'Contoh resmi Sléndro Sanga (Hlm. 21).',
    laras: 'slendro',
    bentuk: 'Ladrang',
    create: createPrabuMataram,
  },
  {
    id: 'mijil-wedharingtyas',
    nama: 'Ketawang Mijil Wedharingtyas',
    deskripsi: 'Mode Ganda (Not Angka + Kepatihan) beserta Vokal/Cakepan (Hlm. 37).',
    laras: 'pelog',
    bentuk: 'Ketawang',
    create: createMijilWedharingtyas,
  },
  {
    id: 'lancaran-kebogiro',
    nama: 'Lancaran Kebogiro',
    deskripsi: 'Struktur Lancaran Pélog Barang bertempo cepat.',
    laras: 'pelog',
    bentuk: 'Lancaran',
    create: createLancaran,
  },
];
