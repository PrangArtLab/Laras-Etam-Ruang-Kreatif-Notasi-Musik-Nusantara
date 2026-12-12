import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  FileText, 
  Clock, 
  CheckCircle2, 
  UserCheck, 
  Music, 
  ArrowLeft,
  Download,
  Upload,
  Sparkles
} from 'lucide-react';
import { Score } from '../model/types';

export interface Participant {
  id: string;
  nama: string;
  instansi: string;
  instrumen: string;
  kontak: string;
  status: 'terdaftar' | 'hadir' | 'tampil';
  catatan?: string;
}

export interface RundownItem {
  id: string;
  waktu: string;
  durasiMenit: number;
  judulSesi: string;
  pengisi: string;
  scoreId?: string;
  scoreTitle?: string;
  pic: string;
  keterangan: string;
}

interface EventRundownViewProps {
  scores: Score[];
  onNavigateEditorWithScore?: (score: Score) => void;
  onBackHome: () => void;
}

const STORAGE_KEY_PARTICIPANTS = 'laras_etam_event_participants_v1';
const STORAGE_KEY_RUNDOWN = 'laras_etam_event_rundown_v1';

const DEFAULT_PARTICIPANTS: Participant[] = [
  { id: 'p1', nama: 'Ki Ageng Purbaya', instansi: 'Karaton Surakarta', instrumen: 'Kendang Sabet', kontak: '081234567890', status: 'tampil', catatan: 'Penabuh Utama' },
  { id: 'p2', nama: 'Nyai Roro Sasmita', instansi: 'Sanggar Seni Kutai', instrumen: 'Gambus Kutai', kontak: '081987654321', status: 'hadir', catatan: 'Solo Vokal' },
  { id: 'p3', nama: 'Awang Darmawan', instansi: 'Sekolah Tinggi Seni Kaltim', instrumen: 'Sampeq', kontak: '081333444555', status: 'terdaftar' },
];

const DEFAULT_RUNDOWN: RundownItem[] = [
  { id: 'r1', waktu: '08:30 - 09:00', durasiMenit: 30, judulSesi: 'Registrasi Peserta & Pembukaan', pengisi: 'Panitia Pelaksana', pic: 'Siti Aminah', keterangan: 'Peserta melakukan daftar ulang dan pengecekan instrumen.' },
  { id: 'r2', waktu: '09:00 - 09:45', durasiMenit: 45, judulSesi: 'Gending Pembuka: Ladrang Wilujeng', pengisi: 'Kelompok Karawitan Etam', pic: 'Ki Ageng Purbaya', keterangan: 'Laras Pelog Pathet Nem. Menggunakan kendang babon kutai.' },
  { id: 'r3', waktu: '09:45 - 10:30', durasiMenit: 45, judulSesi: 'Pementasan Musik Tradisional Sampeq', pengisi: 'Awang Darmawan', pic: 'Rian Hidayat', keterangan: 'Karya instrumental tradisi Dayak Kaltim.' },
];

export function EventRundownView({ scores, onNavigateEditorWithScore, onBackHome }: EventRundownViewProps) {
  const [activeTab, setActiveTab] = useState<'rundown' | 'participants'>('rundown');
  
  // State Participants
  const [participants, setParticipants] = useState<Participant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PARTICIPANTS);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_PARTICIPANTS;
  });

  // State Rundown
  const [rundown, setRundown] = useState<RundownItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_RUNDOWN);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_RUNDOWN;
  });

  // Modal / Form state for Participant
  const [showPartModal, setShowPartModal] = useState(false);
  const [editPartId, setEditPartId] = useState<string | null>(null);
  const [partNama, setPartNama] = useState('');
  const [partInstansi, setPartInstansi] = useState('');
  const [partInstrumen, setPartInstrumen] = useState('Sampeq');
  const [partKontak, setPartKontak] = useState('');
  const [partStatus, setPartStatus] = useState<Participant['status']>('terdaftar');
  const [partCatatan, setPartCatatan] = useState('');

  // Modal / Form state for Rundown
  const [showRunModal, setShowRunModal] = useState(false);
  const [editRunId, setEditRunId] = useState<string | null>(null);
  const [runWaktu, setRunWaktu] = useState('10:00 - 10:30');
  const [runDurasi, setRunDurasi] = useState(30);
  const [runJudul, setRunJudul] = useState('');
  const [runPengisi, setRunPengisi] = useState('');
  const [runScoreId, setRunScoreId] = useState<string>('');
  const [runPic, setRunPic] = useState('');
  const [runKeterangan, setRunKeterangan] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PARTICIPANTS, JSON.stringify(participants));
    } catch {}
  }, [participants]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RUNDOWN, JSON.stringify(rundown));
    } catch {}
  }, [rundown]);

  const handleSaveParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partNama.trim()) return;

    if (editPartId) {
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === editPartId
            ? { ...p, nama: partNama, instansi: partInstansi, instrumen: partInstrumen, kontak: partKontak, status: partStatus, catatan: partCatatan }
            : p
        )
      );
    } else {
      const newP: Participant = {
        id: 'p_' + Date.now(),
        nama: partNama,
        instansi: partInstansi,
        instrumen: partInstrumen,
        kontak: partKontak,
        status: partStatus,
        catatan: partCatatan,
      };
      setParticipants((prev) => [...prev, newP]);
    }
    setShowPartModal(false);
    resetPartForm();
  };

  const resetPartForm = () => {
    setEditPartId(null);
    setPartNama('');
    setPartInstansi('');
    setPartInstrumen('Sampeq');
    setPartKontak('');
    setPartStatus('terdaftar');
    setPartCatatan('');
  };

  const handleEditParticipant = (p: Participant) => {
    setEditPartId(p.id);
    setPartNama(p.nama);
    setPartInstansi(p.instansi);
    setPartInstrumen(p.instrumen);
    setPartKontak(p.kontak);
    setPartStatus(p.status);
    setPartCatatan(p.catatan || '');
    setShowPartModal(true);
  };

  const handleDeleteParticipant = (id: string) => {
    if (confirm('Hapus data peserta ini?')) {
      setParticipants((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleSaveRundown = (e: React.FormEvent) => {
    e.preventDefault();
    if (!runJudul.trim()) return;

    const matchedScore = scores.find((s) => s.id === runScoreId);

    if (editRunId) {
      setRundown((prev) =>
        prev.map((r) =>
          r.id === editRunId
            ? {
                ...r,
                waktu: runWaktu,
                durasiMenit: Number(runDurasi) || 30,
                judulSesi: runJudul,
                pengisi: runPengisi,
                scoreId: runScoreId || undefined,
                scoreTitle: matchedScore?.judul || undefined,
                pic: runPic,
                keterangan: runKeterangan,
              }
            : r
        )
      );
    } else {
      const newR: RundownItem = {
        id: 'r_' + Date.now(),
        waktu: runWaktu,
        durasiMenit: Number(runDurasi) || 30,
        judulSesi: runJudul,
        pengisi: runPengisi,
        scoreId: runScoreId || undefined,
        scoreTitle: matchedScore?.judul || undefined,
        pic: runPic,
        keterangan: runKeterangan,
      };
      setRundown((prev) => [...prev, newR]);
    }
    setShowRunModal(false);
    resetRunForm();
  };

  const resetRunForm = () => {
    setEditRunId(null);
    setRunWaktu('10:30 - 11:00');
    setRunDurasi(30);
    setRunJudul('');
    setRunPengisi('');
    setRunScoreId('');
    setRunPic('');
    setRunKeterangan('');
  };

  const handleEditRundown = (r: RundownItem) => {
    setEditRunId(r.id);
    setRunWaktu(r.waktu);
    setRunDurasi(r.durasiMenit);
    setRunJudul(r.judulSesi);
    setRunPengisi(r.pengisi);
    setRunScoreId(r.scoreId || '');
    setRunPic(r.pic);
    setRunKeterangan(r.keterangan);
    setShowRunModal(true);
  };

  const handleDeleteRundown = (id: string) => {
    if (confirm('Hapus sesi rundown ini?')) {
      setRundown((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleExportTxt = () => {
    let content = `=== RUNDOWN ACARA & DATA PENDAFTARAN ===\n\n`;
    content += `--- DAFTAR PESERTA (${participants.length} orang) ---\n`;
    participants.forEach((p, idx) => {
      content += `${idx + 1}. ${p.nama} (${p.instansi || 'Umum'}) - ${p.instrumen} [Status: ${p.status}] Kont: ${p.kontak}\n`;
    });
    content += `\n--- RUNDOWN ACARA (${rundown.length} Sesi) ---\n`;
    rundown.forEach((r, idx) => {
      content += `${idx + 1}. [${r.waktu}] ${r.judulSesi}\n   Pengisi: ${r.pengisi} | PIC: ${r.pic}${r.scoreTitle ? ` | Partitur: ${r.scoreTitle}` : ''}\n   Keterangan: ${r.keterangan}\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rundown_Dan_Pendaftaran_Acara_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#12110F] text-[#0F172A] dark:text-[#F3EFE8] flex flex-col">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1A1815]/95 backdrop-blur border-b border-[#E2E6EE] dark:border-[#322D27] px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-semibold hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
          <div className="h-5 w-px bg-[#E2E6EE] dark:bg-[#322D27]" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#B45309]/15 dark:bg-[#E2A875]/20 flex items-center justify-center text-[#B45309] dark:text-[#E2A875]">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm md:text-base font-display font-bold">Manajemen Pendaftaran &amp; Rundown Acara</h1>
              <p className="text-[11px] text-[#526075] dark:text-[#AEA598]">Sinkronisasi data peserta dan susunan acara kesenian</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportTxt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-semibold hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Rekap Teks</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeTab === 'participants') {
                resetPartForm();
                setShowPartModal(true);
              } else {
                resetRunForm();
                setShowRunModal(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E] text-xs font-semibold shadow hover:opacity-90"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'participants' ? 'Tambah Peserta' : 'Tambah Sesi Rundown'}</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-8 flex-1 space-y-6">
        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#E2E6EE] dark:border-[#322D27] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('rundown')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'rundown'
                ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E]'
                : 'text-[#526075] dark:text-[#AEA598] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Rundown Acara ({rundown.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('participants')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'participants'
                ? 'bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E]'
                : 'text-[#526075] dark:text-[#AEA598] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Data Pendaftaran Peserta ({participants.length})</span>
          </button>
        </div>

        {/* Tab 1: Rundown Acara */}
        {activeTab === 'rundown' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#1A1815] rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#E2E6EE] dark:border-[#322D27] flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-sm">Susunan Waktu &amp; Sesi Pementasan</h2>
                  <p className="text-xs text-[#526075] dark:text-[#AEA598]">Hubungkan setiap sesi dengan partitur gending yang tersimpan di Laras Etam</p>
                </div>
                <div className="text-xs font-medium text-[#526075] dark:text-[#AEA598]">
                  Total Durasi: {rundown.reduce((acc, r) => acc + (r.durasiMenit || 0), 0)} menit
                </div>
              </div>

              {rundown.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#526075] dark:text-[#AEA598]">
                  Belum ada sesi rundown. Klik &ldquo;Tambah Sesi Rundown&rdquo; di kanan atas.
                </div>
              ) : (
                <div className="divide-y divide-[#E2E6EE] dark:divide-[#322D27]">
                  {rundown.map((r, index) => (
                    <div key={r.id} className="p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-[#F8FAFC]/60 dark:hover:bg-[#25211D]/40 transition-colors">
                      <div className="flex items-start gap-3.5">
                        <div className="w-8 h-8 rounded-full bg-[#18181B]/10 dark:bg-[#E2A875]/15 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {index + 1}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E]">
                              {r.waktu}
                            </span>
                            <span className="text-xs text-[#526075] dark:text-[#AEA598]">
                              ({r.durasiMenit} menit)
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-sm md:text-base">{r.judulSesi}</h3>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#526075] dark:text-[#AEA598]">
                            <span>Pengisi: <strong className="text-[#0F172A] dark:text-[#F3EFE8]">{r.pengisi || '-'}</strong></span>
                            <span>PIC: <strong className="text-[#0F172A] dark:text-[#F3EFE8]">{r.pic || '-'}</strong></span>
                            {r.scoreTitle && (
                              <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#E2A875] font-semibold">
                                <Music className="w-3.5 h-3.5" />
                                <span>Partitur: {r.scoreTitle}</span>
                              </span>
                            )}
                          </div>
                          {r.keterangan && (
                            <p className="text-xs text-[#526075] dark:text-[#AEA598] pt-1">{r.keterangan}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        {r.scoreId && (
                          <button
                            type="button"
                            onClick={() => {
                              const found = scores.find((s) => s.id === r.scoreId);
                              if (found && onNavigateEditorWithScore) {
                                onNavigateEditorWithScore(found);
                              } else {
                                alert('Partitur terkait tidak ditemukan di memori lokal.');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] text-xs font-semibold hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                            title="Buka partitur ini di Editor"
                          >
                            <Music className="w-3.5 h-3.5 text-[#B45309] dark:text-[#E2A875]" />
                            <span>Buka Partitur</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEditRundown(r)}
                          className="p-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                          title="Sunting sesi"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRundown(r.id)}
                          className="p-2 rounded-lg border border-[#DC2626]/30 hover:bg-[#DC2626]/10 text-[#DC2626]"
                          title="Hapus sesi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Data Pendaftaran Peserta */}
        {activeTab === 'participants' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#1A1815] rounded-2xl border border-[#E2E6EE] dark:border-[#322D27] shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#E2E6EE] dark:border-[#322D27] flex items-center justify-between">
                <div>
                  <h2 className="font-display font-bold text-sm">Daftar Pendaftar &amp; Pengisi Acara</h2>
                  <p className="text-xs text-[#526075] dark:text-[#AEA598]">Kelola kontak, instansi, dan status kehadiran peserta</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-[#15803D]/15 text-[#15803D] dark:text-[#7CC79A] font-semibold">
                    {participants.filter((p) => p.status === 'tampil').length} Tampil
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#B45309]/15 text-[#B45309] dark:text-[#F0C070] font-semibold">
                    {participants.filter((p) => p.status === 'hadir').length} Hadir
                  </span>
                </div>
              </div>

              {participants.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#526075] dark:text-[#AEA598]">
                  Belum ada data pendaftar. Klik &ldquo;Tambah Peserta&rdquo; di kanan atas.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F8FAFC] dark:bg-[#25211D] border-b border-[#E2E6EE] dark:border-[#322D27] text-[#526075] dark:text-[#AEA598]">
                      <tr>
                        <th className="p-3.5 font-semibold">Nama Peserta</th>
                        <th className="p-3.5 font-semibold">Instansi / Sanggar</th>
                        <th className="p-3.5 font-semibold">Instrumen</th>
                        <th className="p-3.5 font-semibold">Kontak (WhatsApp)</th>
                        <th className="p-3.5 font-semibold">Status</th>
                        <th className="p-3.5 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E6EE] dark:divide-[#322D27]">
                      {participants.map((p) => (
                        <tr key={p.id} className="hover:bg-[#F8FAFC]/50 dark:hover:bg-[#25211D]/30 transition-colors">
                          <td className="p-3.5 font-bold text-[#0F172A] dark:text-[#F3EFE8]">
                            <div>{p.nama}</div>
                            {p.catatan && <div className="text-[10px] font-normal text-[#526075] dark:text-[#AEA598]">{p.catatan}</div>}
                          </td>
                          <td className="p-3.5 text-[#526075] dark:text-[#AEA598]">{p.instansi || '-'}</td>
                          <td className="p-3.5 font-semibold text-[#B45309] dark:text-[#E2A875]">{p.instrumen}</td>
                          <td className="p-3.5 text-[#526075] dark:text-[#AEA598]">{p.kontak || '-'}</td>
                          <td className="p-3.5">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                p.status === 'tampil'
                                  ? 'bg-[#15803D]/15 text-[#15803D] dark:text-[#7CC79A]'
                                  : p.status === 'hadir'
                                  ? 'bg-[#B45309]/15 text-[#B45309] dark:text-[#F0C070]'
                                  : 'bg-[#526075]/15 text-[#526075] dark:text-[#AEA598]'
                              }`}
                            >
                              {p.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3.5 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditParticipant(p)}
                              className="px-2.5 py-1 rounded border border-[#E2E6EE] dark:border-[#322D27] hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                            >
                              Sunting
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteParticipant(p.id)}
                              className="px-2.5 py-1 rounded border border-[#DC2626]/30 text-[#DC2626] hover:bg-[#DC2626]/10"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modal Form Peserta */}
      {showPartModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1815] border border-[#E2E6EE] dark:border-[#322D27] rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="font-display font-bold text-base">{editPartId ? 'Sunting Peserta' : 'Tambah Peserta Baru'}</h3>
            <form onSubmit={handleSaveParticipant} className="space-y-3.5">
              <div>
                <label className="block font-semibold mb-1">Nama Lengkap &amp; Gelar</label>
                <input
                  type="text"
                  required
                  value={partNama}
                  onChange={(e) => setPartNama(e.target.value)}
                  placeholder="Contoh: Ki Ageng Purbaya"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Instansi / Sanggar</label>
                  <input
                    type="text"
                    value={partInstansi}
                    onChange={(e) => setPartInstansi(e.target.value)}
                    placeholder="Contoh: Karaton Surakarta"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Instrumen / Peran</label>
                  <input
                    type="text"
                    value={partInstrumen}
                    onChange={(e) => setPartInstrumen(e.target.value)}
                    placeholder="Contoh: Kendang Sabet"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Kontak WhatsApp</label>
                  <input
                    type="text"
                    value={partKontak}
                    onChange={(e) => setPartKontak(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Status Kehadiran</label>
                  <select
                    value={partStatus}
                    onChange={(e) => setPartStatus(e.target.value as Participant['status'])}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  >
                    <option value="terdaftar">Terdaftar</option>
                    <option value="hadir">Hadir</option>
                    <option value="tampil">Tampil</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Catatan / Peran Khusus</label>
                <input
                  type="text"
                  value={partCatatan}
                  onChange={(e) => setPartCatatan(e.target.value)}
                  placeholder="Contoh: Penabuh Utama / Pengisi Sesi 2"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPartModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] font-semibold hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E] font-semibold"
                >
                  Simpan Peserta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Form Rundown */}
      {showRunModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1A1815] border border-[#E2E6EE] dark:border-[#322D27] rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 text-xs">
            <h3 className="font-display font-bold text-base">{editRunId ? 'Sunting Sesi Rundown' : 'Tambah Sesi Rundown Baru'}</h3>
            <form onSubmit={handleSaveRundown} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Rentang Waktu</label>
                  <input
                    type="text"
                    required
                    value={runWaktu}
                    onChange={(e) => setRunWaktu(e.target.value)}
                    placeholder="Contoh: 09:00 - 09:45"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Durasi (Menit)</label>
                  <input
                    type="number"
                    value={runDurasi}
                    onChange={(e) => setRunDurasi(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Judul Sesi / Pementasan</label>
                <input
                  type="text"
                  required
                  value={runJudul}
                  onChange={(e) => setRunJudul(e.target.value)}
                  placeholder="Contoh: Ladrang Wilujeng Pelog Nem"
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Pengisi / Kelompok</label>
                  <input
                    type="text"
                    value={runPengisi}
                    onChange={(e) => setRunPengisi(e.target.value)}
                    placeholder="Contoh: Karawitan Etam"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">PIC (Penanggung Jawab)</label>
                  <input
                    type="text"
                    value={runPic}
                    onChange={(e) => setRunPic(e.target.value)}
                    placeholder="Contoh: Ki Ageng"
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Tautkan Partitur Laras Etam (Opsional)</label>
                <select
                  value={runScoreId}
                  onChange={(e) => setRunScoreId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                >
                  <option value="">-- Tanpa Partitur Terkait --</option>
                  {scores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.judul || 'Tanpa Judul'} ({s.notasi})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Keterangan / Deskripsi Sesi</label>
                <textarea
                  value={runKeterangan}
                  onChange={(e) => setRunKeterangan(e.target.value)}
                  rows={2}
                  placeholder="Keterangan tambahan untuk panitia..."
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] bg-[#F8FAFC] dark:bg-[#25211D]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRunModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2E6EE] dark:border-[#322D27] font-semibold hover:bg-[#EEF1F6] dark:hover:bg-[#25211D]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#18181B] text-white dark:bg-[#E2A875] dark:text-[#11100E] font-semibold"
                >
                  Simpan Sesi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
