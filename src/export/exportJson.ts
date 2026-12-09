import { Score } from '../model/types';
import { migrateScoreToCurrentVersion } from '../model/migration';

export function downloadScoreJson(score: Score): void {
  const json = JSON.stringify(score, null, 2);
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.laras.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importScoreFromJsonString(
  rawText: string
): { ok: true; score: Score } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Struktur berkas JSON tidak berupa objek partitur.' };
    }
    if (!Array.isArray(parsed.bagian) && typeof parsed.judul !== 'string') {
      return { ok: false, error: 'Berkas JSON tidak mengenali format partitur Laras Etam.' };
    }
    const migrated = migrateScoreToCurrentVersion(parsed);
    return { ok: true, score: migrated };
  } catch {
    return { ok: false, error: 'Berkas JSON rusak atau gagal diparsing.' };
  }
}
