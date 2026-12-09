import { Score } from '../model/types';
import { migrateScoreToCurrentVersion } from '../model/migration';

export interface FilePickerHandle {
  name: string;
  createWritable?: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

export async function openLocalScoreFile(): Promise<{
  score: Score;
  handle: FilePickerHandle | null;
  fileName: string;
} | null> {
  const win = window as Window & {
    showOpenFilePicker?: (opts?: unknown) => Promise<
      Array<{
        name: string;
        getFile: () => Promise<File>;
        createWritable?: () => Promise<{
          write: (data: string) => Promise<void>;
          close: () => Promise<void>;
        }>;
      }>
    >;
  };

  if (typeof win.showOpenFilePicker === 'function') {
    try {
      const [handle] = await win.showOpenFilePicker({
        types: [
          {
            description: 'Partitur Laras Etam (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
        multiple: false,
      });
      const file = await handle.getFile();
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      return {
        score: migrateScoreToCurrentVersion(parsed),
        handle,
        fileName: file.name,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return null;
      throw err;
    }
  }

  return await new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        resolve({
          score: migrateScoreToCurrentVersion(parsed),
          handle: null,
          fileName: file.name,
        });
      } catch (e) {
        reject(e);
      }
    };
    input.click();
  });
}

export async function saveScoreToLocalFile(
  score: Score,
  existingHandle: FilePickerHandle | null,
  forcePromptNewFile = false
): Promise<{
  cancelled: boolean;
  handle: FilePickerHandle | null;
  fileName: string | null;
  method: 'fs-handle' | 'download';
}> {
  const json = JSON.stringify(score, null, 2);
  const slug =
    (score.judul || 'partitur').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'partitur';
  const suggestedName = `${slug}.laras.json`;

  if (existingHandle && !forcePromptNewFile && typeof existingHandle.createWritable === 'function') {
    const writable = await existingHandle.createWritable();
    await writable.write(json);
    await writable.close();
    return {
      cancelled: false,
      handle: existingHandle,
      fileName: existingHandle.name,
      method: 'fs-handle',
    };
  }

  const win = window as Window & {
    showSaveFilePicker?: (opts?: unknown) => Promise<{
      name: string;
      createWritable: () => Promise<{
        write: (data: string) => Promise<void>;
        close: () => Promise<void>;
      }>;
    }>;
  };

  if (typeof win.showSaveFilePicker === 'function') {
    try {
      const handle = await win.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: 'Partitur Laras Etam (.json)',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(json);
      await writable.close();
      return {
        cancelled: false,
        handle,
        fileName: handle.name,
        method: 'fs-handle',
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return { cancelled: true, handle: existingHandle, fileName: null, method: 'fs-handle' };
      }
      throw err;
    }
  }

  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedName;
  a.click();
  URL.revokeObjectURL(url);
  return {
    cancelled: false,
    handle: null,
    fileName: suggestedName,
    method: 'download',
  };
}
