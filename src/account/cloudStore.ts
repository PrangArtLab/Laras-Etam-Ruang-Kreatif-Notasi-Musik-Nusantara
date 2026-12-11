import { deleteUser, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  EditorPreferences,
  EditorShortcutMap,
  MotifItem,
  PerangkatProfile,
  Score,
  ScoreSection,
} from '../model/types';
import { genId, migrateScoreToCurrentVersion } from '../model/migration';
import { getFirebaseDb, handleFirestoreError, OperationType } from './firebaseClient';
import { clearVerifiedSessionCache, clearCachedDriveAccessToken, reauthenticateCurrentUser } from './authService';

function isBrowserOnline(): boolean {
  return typeof navigator === 'undefined' ? true : navigator.onLine;
}

const CHUNK_THRESHOLD_BYTES = 700 * 1024; // 700 KB sesuai aturan keamanan & spesifikasi
const ensuredProfileSessions = new Map<string, { displayName: string; email: string }>();
const knownCloudProjectKeys = new Set<string>();

export interface CloudProjectRecord {
  projectId: string;
  judul: string;
  versi: number;
  notasi: string;
  laras: string;
  pathet: string;
  updatedAtMs: number;
  hasPendingWrites: boolean;
  fromCache: boolean;
  score: Score;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function normalizeCloudNotasi(
  notasi: Score['notasi']
): 'angka' | 'kepatihan' | 'ganda' | 'gabungan' | 'umum' {
  if (
    notasi === 'angka' ||
    notasi === 'kepatihan' ||
    notasi === 'ganda' ||
    notasi === 'gabungan' ||
    notasi === 'umum'
  ) {
    return notasi;
  }
  return 'umum';
}

function sanitizeDocId(rawId: string, prefix = 'doc'): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || genId(prefix);
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function ensureUserProfileDoc(user: User): Promise<void> {
  if (!user.emailVerified || !isBrowserOnline()) return;
  const nextName = (user.displayName || 'Pengguna Laras Etam').slice(0, 120);
  const nextEmail = (user.email || '').slice(0, 200);
  const cached = ensuredProfileSessions.get(user.uid);
  if (cached && cached.displayName === nextName && cached.email === nextEmail) {
    return;
  }

  const db = getFirebaseDb();
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: nextName,
        email: nextEmail,
        acceptedPrivacyAt: new Date().toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      const prevName = String(data?.displayName || 'Pengguna Laras Etam').slice(0, 120);
      const prevEmail = String(data?.email || '').slice(0, 200);
      if (prevName !== nextName || prevEmail !== nextEmail) {
        await updateDoc(ref, {
          displayName: nextName || prevName,
          email: nextEmail || prevEmail,
          updatedAt: serverTimestamp(),
        });
      }
    }
    ensuredProfileSessions.set(user.uid, { displayName: nextName, email: nextEmail });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveProjectToCloud(user: User, score: Score): Promise<void> {
  if (!user.emailVerified) {
    throw new Error('Verifikasi email diperlukan sebelum menyimpan ke Cloud.');
  }
  if (!isBrowserOnline()) {
    throw new Error('Perangkat sedang luring. Perubahan disimpan secara lokal.');
  }
  const db = getFirebaseDb();
  const projectId = sanitizeDocId(score.id, 'score');
  const docPath = `users/${user.uid}/projects/${projectId}`;
  const ref = doc(db, 'users', user.uid, 'projects', projectId);
  const cacheKey = `${user.uid}:${projectId}`;

  const cleanScore = stripUndefinedDeep({ ...score, id: projectId });
  const serializedSize = new TextEncoder().encode(JSON.stringify(cleanScore)).length;
  const needsChunking = serializedSize > CHUNK_THRESHOLD_BYTES && cleanScore.bagian.length > 0;

  const isiToStore = needsChunking
    ? { ...cleanScore, bagian: [] }
    : cleanScore;

  const bagianIds = needsChunking
    ? cleanScore.bagian.map((b, idx) => sanitizeDocId(b.id || `bagian_${idx}`, 'bagian'))
    : [];

  try {
    const baseFields = {
      judul: (cleanScore.judul || 'Partitur Tanpa Judul').slice(0, 200),
      versi: Math.max(1, Math.min(10, Number(cleanScore.versi) || 3)),
      notasi: normalizeCloudNotasi(cleanScore.notasi),
      laras: cleanScore.laras,
      pathet: cleanScore.pathet || 'none',
      isi: isiToStore,
      chunkedBagian: needsChunking,
      bagianIds,
      updatedAt: serverTimestamp(),
    };

    if (knownCloudProjectKeys.has(cacheKey)) {
      try {
        await updateDoc(ref, baseFields);
      } catch (updateErr) {
        const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
        if (msg.toLowerCase().includes('not-found') || msg.toLowerCase().includes('no document to update')) {
          await setDoc(ref, {
            ...baseFields,
            createdAt: serverTimestamp(),
          });
        } else {
          throw updateErr;
        }
      }
    } else {
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          ...baseFields,
          createdAt: serverTimestamp(),
        });
      } else {
        await updateDoc(ref, baseFields);
      }
      knownCloudProjectKeys.add(cacheKey);
    }

    if (needsChunking) {
      for (let i = 0; i < cleanScore.bagian.length; i += 1) {
        const bId = bagianIds[i];
        const chunkRef = doc(db, 'users', user.uid, 'projects', projectId, 'bagian', bId);
        await setDoc(chunkRef, {
          projectId,
          bagianId: bId,
          urutan: i,
          data: stripUndefinedDeep(cleanScore.bagian[i]),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function fetchUserCloudProjectsOnce(user: User): Promise<CloudProjectRecord[]> {
  if (!user.emailVerified || !isBrowserOnline()) {
    return [];
  }
  const db = getFirebaseDb();
  const colPath = `users/${user.uid}/projects`;
  try {
    const snap = await getDocs(query(collection(db, 'users', user.uid, 'projects'), limit(50)));
    const list: CloudProjectRecord[] = [];
    for (const docSnap of snap.docs) {
      knownCloudProjectKeys.add(`${user.uid}:${docSnap.id}`);
      const d = docSnap.data();
      const rawScore = (d.isi ?? {}) as Record<string, unknown>;
      if (d.chunkedBagian) {
        try {
          const chunksSnap = await getDocs(
            query(
              collection(db, 'users', user.uid, 'projects', docSnap.id, 'bagian'),
              limit(100)
            )
          );
          const chunks: Array<{ urutan: number; data: ScoreSection }> = [];
          chunksSnap.forEach((c) => {
            const cd = c.data();
            chunks.push({
              urutan: Number(cd.urutan ?? 0),
              data: cd.data as ScoreSection,
            });
          });
          chunks.sort((a, b) => a.urutan - b.urutan);
          rawScore.bagian = chunks.map((c) => c.data);
        } catch {
          // Abaikan error chunk bila masih offline sebagian
        }
      }

      const score = migrateScoreToCurrentVersion({ ...rawScore, id: docSnap.id });
      const rawPathet = String(d.pathet ?? score.pathet ?? '');
      list.push({
        projectId: docSnap.id,
        judul: String(d.judul ?? score.judul),
        versi: Number(d.versi ?? score.versi),
        notasi: String(d.notasi ?? score.notasi),
        laras: String(d.laras ?? score.laras),
        pathet: rawPathet === 'none' ? '' : rawPathet,
        updatedAtMs: toMillis(d.updatedAt),
        hasPendingWrites: docSnap.metadata.hasPendingWrites,
        fromCache: docSnap.metadata.fromCache,
        score,
      });
    }
    list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colPath);
  }
}

export function subscribeUserCloudProjects(
  user: User,
  onData: (records: CloudProjectRecord[]) => void,
  onError?: (message: string) => void
): () => void {
  if (!user.emailVerified || !isBrowserOnline()) {
    onData([]);
    return () => {};
  }
  const db = getFirebaseDb();
  const colPath = `users/${user.uid}/projects`;
  const q = query(collection(db, 'users', user.uid, 'projects'), limit(50));

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      void (async () => {
        const list: CloudProjectRecord[] = [];
        for (const docSnap of snap.docs) {
          knownCloudProjectKeys.add(`${user.uid}:${docSnap.id}`);
          const d = docSnap.data();
          const rawScore = (d.isi ?? {}) as Record<string, unknown>;
          if (d.chunkedBagian && !docSnap.metadata.hasPendingWrites) {
            try {
              const chunksSnap = await getDocs(
                query(
                  collection(db, 'users', user.uid, 'projects', docSnap.id, 'bagian'),
                  limit(100)
                )
              );
              const chunks: Array<{ urutan: number; data: ScoreSection }> = [];
              chunksSnap.forEach((c) => {
                const cd = c.data();
                chunks.push({
                  urutan: Number(cd.urutan ?? 0),
                  data: cd.data as ScoreSection,
                });
              });
              chunks.sort((a, b) => a.urutan - b.urutan);
              rawScore.bagian = chunks.map((c) => c.data);
            } catch {
              // Abaikan error chunk bila masih offline sebagian
            }
          }

          const score = migrateScoreToCurrentVersion({ ...rawScore, id: docSnap.id });
          const rawPathet = String(d.pathet ?? score.pathet ?? '');
          list.push({
            projectId: docSnap.id,
            judul: String(d.judul ?? score.judul),
            versi: Number(d.versi ?? score.versi),
            notasi: String(d.notasi ?? score.notasi),
            laras: String(d.laras ?? score.laras),
            pathet: rawPathet === 'none' ? '' : rawPathet,
            updatedAtMs: toMillis(d.updatedAt),
            hasPendingWrites: docSnap.metadata.hasPendingWrites,
            fromCache: docSnap.metadata.fromCache,
            score,
          });
        }
        list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        onData(list);
      })();
    },
    (error) => {
      if (onError) onError(error.message);
      handleFirestoreError(error, OperationType.LIST, colPath);
    }
  );
}

export async function deleteProjectFromCloud(user: User, projectId: string): Promise<void> {
  if (!user.emailVerified || !isBrowserOnline()) return;
  const db = getFirebaseDb();
  const safeId = sanitizeDocId(projectId, 'score');
  const path = `users/${user.uid}/projects/${safeId}`;
  try {
    const chunksSnap = await getDocs(
      query(collection(db, 'users', user.uid, 'projects', safeId, 'bagian'), limit(100))
    );
    for (const c of chunksSnap.docs) {
      await deleteDoc(c.ref);
    }
    await deleteDoc(doc(db, 'users', user.uid, 'projects', safeId));
    knownCloudProjectKeys.delete(`${user.uid}:${safeId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveUserSettingsDoc(
  user: User,
  docType: 'preferences' | 'shortcuts' | 'motifs' | 'styles',
  payload: Record<string, unknown>
): Promise<void> {
  if (!user.emailVerified || !isBrowserOnline()) return;
  const db = getFirebaseDb();
  const path = `users/${user.uid}/settings/${docType}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'settings', docType), {
      docType,
      payload: stripUndefinedDeep(payload),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadUserSettingsBundle(user: User): Promise<{
  preferences?: Partial<EditorPreferences>;
  shortcuts?: Partial<EditorShortcutMap>;
  motifs?: MotifItem[];
}> {
  if (!user.emailVerified || !isBrowserOnline()) return {};
  const db = getFirebaseDb();
  const path = `users/${user.uid}/settings`;
  try {
    const snap = await getDocs(query(collection(db, 'users', user.uid, 'settings'), limit(20)));
    const out: {
      preferences?: Partial<EditorPreferences>;
      shortcuts?: Partial<EditorShortcutMap>;
      motifs?: MotifItem[];
    } = {};
    snap.forEach((d) => {
      const data = d.data();
      if (data.docType === 'preferences') {
        out.preferences = data.payload as Partial<EditorPreferences>;
      } else if (data.docType === 'shortcuts') {
        out.shortcuts = data.payload as Partial<EditorShortcutMap>;
      } else if (data.docType === 'motifs') {
        const items = (data.payload as { items?: MotifItem[] })?.items;
        if (Array.isArray(items)) out.motifs = items;
      }
    });
    return out;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function loadPerangkatFromCloud(user: User): Promise<PerangkatProfile[]> {
  if (!user.emailVerified || !isBrowserOnline()) return [];
  const db = getFirebaseDb();
  const path = `users/${user.uid}/perangkat`;
  try {
    const snap = await getDocs(query(collection(db, 'users', user.uid, 'perangkat'), limit(50)));
    const res: PerangkatProfile[] = [];
    snap.forEach((d) => {
      const data = d.data();
      res.push({
        id: String(data.id ?? d.id),
        nama: String(data.nama ?? 'Perangkat'),
        keterangan: typeof data.keterangan === 'string' ? data.keterangan : undefined,
        tuning: data.tuning as PerangkatProfile['tuning'],
        diperbarui: new Date(toMillis(data.updatedAt)).toISOString(),
      });
    });
    return res;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function savePerangkatToCloud(
  user: User,
  profile: PerangkatProfile
): Promise<void> {
  if (!user.emailVerified || !isBrowserOnline()) return;
  const db = getFirebaseDb();
  const safeId = sanitizeDocId(profile.id, 'perangkat');
  const path = `users/${user.uid}/perangkat/${safeId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'perangkat', safeId), {
      id: safeId,
      nama: (profile.nama || 'Perangkat').slice(0, 120),
      ...(profile.keterangan ? { keterangan: profile.keterangan.slice(0, 300) } : {}),
      tuning: stripUndefinedDeep(profile.tuning),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function createReadOnlyShareLink(
  user: User,
  score: Score
): Promise<{ shareId: string; url: string }> {
  if (!user.emailVerified) {
    throw new Error('Verifikasi email diperlukan untuk membuat tautan baca-saja.');
  }
  const db = getFirebaseDb();
  const shareId = sanitizeDocId(genId('share'), 'share');
  const path = `shared/${shareId}`;
  try {
    await setDoc(doc(db, 'shared', shareId), {
      shareId,
      ownerUid: user.uid,
      judul: (score.judul || 'Partitur Bersama').slice(0, 200),
      isPublic: true,
      scoreData: stripUndefinedDeep(score),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const url = `${window.location.origin}${window.location.pathname}?shared=${encodeURIComponent(shareId)}`;
    return { shareId, url };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadSharedScoreById(shareId: string): Promise<Score | null> {
  const db = getFirebaseDb();
  const safeId = sanitizeDocId(shareId, 'share');
  const path = `shared/${safeId}`;
  try {
    const snap = await getDoc(doc(db, 'shared', safeId));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data?.scoreData) return null;
    return migrateScoreToCurrentVersion(data.scoreData);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function exportAllUserCloudData(user: User): Promise<Record<string, unknown>> {
  const db = getFirebaseDb();
  const uid = user.uid;
  const profileSnap = await getDoc(doc(db, 'users', uid));
  const projectsSnap = await getDocs(query(collection(db, 'users', uid, 'projects'), limit(100)));
  const settingsSnap = await getDocs(query(collection(db, 'users', uid, 'settings'), limit(20)));
  const perangkatSnap = await getDocs(query(collection(db, 'users', uid, 'perangkat'), limit(50)));

  return {
    exportedAt: new Date().toISOString(),
    profile: profileSnap.exists() ? profileSnap.data() : { uid, email: user.email },
    projects: projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    settings: settingsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    perangkat: perangkatSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
  };
}

export async function deleteAccountAndAllData(
  user: User,
  passwordIfEmail?: string
): Promise<void> {
  await reauthenticateCurrentUser(user, passwordIfEmail);
  const db = getFirebaseDb();
  const uid = user.uid;

  const projectsSnap = await getDocs(query(collection(db, 'users', uid, 'projects'), limit(100)));
  for (const p of projectsSnap.docs) {
    const chunks = await getDocs(
      query(collection(db, 'users', uid, 'projects', p.id, 'bagian'), limit(100))
    );
    for (const c of chunks.docs) await deleteDoc(c.ref);
    await deleteDoc(p.ref);
  }

  const settingsSnap = await getDocs(query(collection(db, 'users', uid, 'settings'), limit(20)));
  for (const s of settingsSnap.docs) await deleteDoc(s.ref);

  const perangkatSnap = await getDocs(query(collection(db, 'users', uid, 'perangkat'), limit(50)));
  for (const per of perangkatSnap.docs) await deleteDoc(per.ref);

  await deleteDoc(doc(db, 'users', uid));
  clearCachedDriveAccessToken();
  clearVerifiedSessionCache();
  await deleteUser(user);
}
