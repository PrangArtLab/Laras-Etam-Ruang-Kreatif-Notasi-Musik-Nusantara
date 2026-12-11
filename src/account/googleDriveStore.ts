import { migrateScoreToCurrentVersion } from '../model/migration';
import type { Score } from '../model/types';

export const DRIVE_FOLDER_NAME = 'Laras Etam';
const DRIVE_FILES_ENDPOINT = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_ENDPOINT = 'https://www.googleapis.com/upload/drive/v3/files';

export interface DriveScoreFileMeta {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
  scoreId?: string;
}

export class DriveApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

let cachedFolderState: { tokenPrefix: string; folderId: string; webViewLink?: string } | null = null;

export function clearDriveFolderCache(): void {
  cachedFolderState = null;
}

function buildScoreFileName(score: Score): string {
  const safeBase = (score.judul || 'partitur-tanpa-judul')
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  const shortId = score.id.slice(0, 8);
  return `${safeBase || 'Partitur'} [${shortId}].laras.json`;
}

async function parseDriveError(res: Response, fallback: string): Promise<DriveApiError> {
  let msg = fallback;
  try {
    const data = await res.json();
    if (data?.error?.message) {
      msg = `${fallback}: ${data.error.message}`;
    }
  } catch {
    // ignore JSON error parse failure
  }
  return new DriveApiError(msg, res.status);
}

export async function ensureLarasEtamFolder(
  token: string,
): Promise<{ folderId: string; webViewLink?: string }> {
  const prefix = token.slice(0, 24);
  if (cachedFolderState && cachedFolderState.tokenPrefix === prefix) {
    return { folderId: cachedFolderState.folderId, webViewLink: cachedFolderState.webViewLink };
  }

  const q = encodeURIComponent(
    `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
  );
  const findRes = await fetch(
    `${DRIVE_FILES_ENDPOINT}?q=${q}&fields=files(id,name,webViewLink)&spaces=drive`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!findRes.ok) {
    throw await parseDriveError(findRes, 'Gagal memeriksa folder Laras Etam di Google Drive');
  }
  const findData = (await findRes.json()) as { files?: Array<{ id: string; webViewLink?: string }> };
  if (findData.files && findData.files.length > 0) {
    const existing = findData.files[0];
    cachedFolderState = {
      tokenPrefix: prefix,
      folderId: existing.id,
      webViewLink: existing.webViewLink || `https://drive.google.com/drive/folders/${existing.id}`,
    };
    return { folderId: cachedFolderState.folderId, webViewLink: cachedFolderState.webViewLink };
  }

  const createRes = await fetch(`${DRIVE_FILES_ENDPOINT}?fields=id,name,webViewLink`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  if (!createRes.ok) {
    throw await parseDriveError(createRes, 'Gagal membuat folder Laras Etam di Google Drive');
  }
  const created = (await createRes.json()) as { id: string; webViewLink?: string };
  cachedFolderState = {
    tokenPrefix: prefix,
    folderId: created.id,
    webViewLink: created.webViewLink || `https://drive.google.com/drive/folders/${created.id}`,
  };
  return { folderId: cachedFolderState.folderId, webViewLink: cachedFolderState.webViewLink };
}

export async function listDriveScores(token: string, folderId: string): Promise<DriveScoreFileMeta[]> {
  const q = encodeURIComponent(
    `'${folderId}' in parents and trashed = false and mimeType != 'application/vnd.google-apps.folder'`,
  );
  const res = await fetch(
    `${DRIVE_FILES_ENDPOINT}?q=${q}&fields=files(id,name,modifiedTime,webViewLink,appProperties)&pageSize=100&orderBy=modifiedTime desc`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (!res.ok) {
    throw await parseDriveError(res, 'Gagal membaca daftar file dari Google Drive');
  }
  const data = (await res.json()) as {
    files?: Array<{
      id: string;
      name: string;
      modifiedTime?: string;
      webViewLink?: string;
      appProperties?: Record<string, string>;
    }>;
  };
  return (data.files ?? [])
    .filter((f) => f.name.endsWith('.laras.json') || f.appProperties?.app === 'laras-etam')
    .map((f) => ({
      id: f.id,
      name: f.name,
      modifiedTime: f.modifiedTime,
      webViewLink: f.webViewLink,
      scoreId: f.appProperties?.larasEtamId,
    }));
}

export async function downloadDriveScore(token: string, fileId: string): Promise<Score> {
  const res = await fetch(`${DRIVE_FILES_ENDPOINT}/${encodeURIComponent(fileId)}?alt=media`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw await parseDriveError(res, 'Gagal mengunduh partitur dari Google Drive');
  }
  const raw = (await res.json()) as Score;
  return migrateScoreToCurrentVersion(raw);
}

function buildMultipartBody(metadata: Record<string, unknown>, payloadJson: string, boundary: string): string {
  return [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    JSON.stringify(metadata),
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    payloadJson,
    `--${boundary}--`,
  ].join('\r\n');
}

export async function createDriveScoreFile(
  token: string,
  folderId: string,
  score: Score,
): Promise<DriveScoreFileMeta> {
  const boundary = `laras_etam_boundary_${Date.now()}`;
  const metadata = {
    name: buildScoreFileName(score),
    parents: [folderId],
    mimeType: 'application/json',
    appProperties: {
      app: 'laras-etam',
      larasEtamId: score.id,
    },
  };
  const body = buildMultipartBody(metadata, JSON.stringify(score, null, 2), boundary);

  const res = await fetch(
    `${DRIVE_UPLOAD_ENDPOINT}?uploadType=multipart&fields=id,name,modifiedTime,webViewLink,appProperties`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    },
  );
  if (!res.ok) {
    throw await parseDriveError(res, 'Gagal mengunggah partitur baru ke Google Drive');
  }
  const created = (await res.json()) as {
    id: string;
    name: string;
    modifiedTime?: string;
    webViewLink?: string;
    appProperties?: Record<string, string>;
  };
  return {
    id: created.id,
    name: created.name,
    modifiedTime: created.modifiedTime,
    webViewLink: created.webViewLink,
    scoreId: created.appProperties?.larasEtamId || score.id,
  };
}

/**
 * Memperbarui file yang sudah ada di Google Drive.
 * Hanya dipanggil setelah pengguna menyetujui konfirmasi eksplisit di modal.
 */
export async function updateDriveScoreFile(
  token: string,
  fileId: string,
  score: Score,
): Promise<DriveScoreFileMeta> {
  const boundary = `laras_etam_patch_${Date.now()}`;
  const metadata = {
    name: buildScoreFileName(score),
    mimeType: 'application/json',
    appProperties: {
      app: 'laras-etam',
      larasEtamId: score.id,
    },
  };
  const body = buildMultipartBody(metadata, JSON.stringify(score, null, 2), boundary);

  const res = await fetch(
    `${DRIVE_UPLOAD_ENDPOINT}/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,modifiedTime,webViewLink,appProperties`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    },
  );
  if (!res.ok) {
    throw await parseDriveError(res, 'Gagal memperbarui file partitur di Google Drive');
  }
  const updated = (await res.json()) as {
    id: string;
    name: string;
    modifiedTime?: string;
    webViewLink?: string;
    appProperties?: Record<string, string>;
  };
  return {
    id: updated.id,
    name: updated.name,
    modifiedTime: updated.modifiedTime,
    webViewLink: updated.webViewLink,
    scoreId: updated.appProperties?.larasEtamId || score.id,
  };
}

/**
 * Menghapus file dari Google Drive.
 * Hanya dipanggil setelah pengguna menyetujui konfirmasi eksplisit di modal.
 */
export async function deleteDriveScoreFile(token: string, fileId: string): Promise<void> {
  const res = await fetch(`${DRIVE_FILES_ENDPOINT}/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok && res.status !== 404) {
    throw await parseDriveError(res, 'Gagal menghapus file partitur dari Google Drive');
  }
}
