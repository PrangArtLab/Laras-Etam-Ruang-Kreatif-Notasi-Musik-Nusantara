import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getRedirectResult,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updatePassword,
  updateProfile,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { getFirebaseAuth } from './firebaseClient';
import { idbGetKv, idbPutKv } from '../editor/localDb';

export const GOOGLE_DRIVE_SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;
const VERIFIED_SESSION_KEY = 'laras_etam_verified_session_v1';

export function getFirebaseProjectId(): string {
  return firebaseConfig.projectId;
}

export function getFirebaseAuthorizedDomainsUrl(): string {
  return `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;
}

export function getCurrentHostname(): string {
  if (typeof window === 'undefined') return '';
  return window.location.hostname || '';
}

export function extractFirebaseAuthCode(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  const codeMatch = raw.match(/\((auth\/[a-z0-9-]+)\)/i);
  return (
    (error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '') ||
    codeMatch?.[1] ||
    ''
  ).toLowerCase();
}

export function isUnauthorizedDomainError(error: unknown): boolean {
  return extractFirebaseAuthCode(error) === 'auth/unauthorized-domain';
}

export function isPopupBlockedError(error: unknown): boolean {
  const code = extractFirebaseAuthCode(error);
  return (
    code === 'auth/popup-blocked' ||
    code === 'auth/operation-not-supported-in-this-environment'
  );
}

export interface CachedVerifiedSession {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: true;
  cachedAt: string;
}

// Token akses Google Drive HANYA disimpan di memori (bukan localStorage/sessionStorage).
let cachedDriveAccessToken: string | null = null;

export function getCachedDriveAccessToken(): string | null {
  return cachedDriveAccessToken;
}

export function clearCachedDriveAccessToken(): void {
  cachedDriveAccessToken = null;
}

export function saveVerifiedSessionCache(user: User): void {
  if (!user.emailVerified) return;
  const payload: CachedVerifiedSession = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
    emailVerified: true,
    cachedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(VERIFIED_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Abaikan jika penyimpanan dibatasi
  }
  void idbPutKv(VERIFIED_SESSION_KEY, payload);
}

export function loadVerifiedSessionCache(): CachedVerifiedSession | null {
  try {
    const raw = window.localStorage.getItem(VERIFIED_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedVerifiedSession>;
    if (parsed && typeof parsed.uid === 'string' && parsed.emailVerified === true) {
      return parsed as CachedVerifiedSession;
    }
    return null;
  } catch {
    return null;
  }
}

export async function hydrateVerifiedSessionCache(): Promise<CachedVerifiedSession | null> {
  const sync = loadVerifiedSessionCache();
  if (sync) return sync;
  try {
    const fromIdb = await idbGetKv<CachedVerifiedSession>(VERIFIED_SESSION_KEY);
    if (fromIdb && fromIdb.uid && fromIdb.emailVerified) {
      return fromIdb;
    }
  } catch {
    // Abaikan
  }
  return null;
}

export function clearVerifiedSessionCache(): void {
  try {
    window.localStorage.removeItem(VERIFIED_SESSION_KEY);
    window.dispatchEvent(new Event('laras-etam-session-cleared'));
  } catch {
    // Abaikan
  }
  void idbPutKv(VERIFIED_SESSION_KEY, null);
}

function buildGoogleDriveProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of GOOGLE_DRIVE_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, (user) => {
    if (user?.emailVerified) {
      saveVerifiedSessionCache(user);
    }
    callback(user);
  });
}

export async function signInWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  const provider = buildGoogleDriveProvider();
  const cred = await signInWithPopup(auth, provider);
  const oauthCred = GoogleAuthProvider.credentialFromResult(cred);
  if (oauthCred?.accessToken) {
    cachedDriveAccessToken = oauthCred.accessToken;
  }
  if (cred.user.emailVerified) {
    saveVerifiedSessionCache(cred.user);
  }
  return cred.user;
}

export async function signInWithGoogleRedirect(): Promise<void> {
  const auth = getFirebaseAuth();
  const provider = buildGoogleDriveProvider();
  await signInWithRedirect(auth, provider);
}

export async function completeGoogleRedirectSignIn(): Promise<User | null> {
  const auth = getFirebaseAuth();
  const result = await getRedirectResult(auth);
  if (!result) return null;
  const oauthCred = GoogleAuthProvider.credentialFromResult(result);
  if (oauthCred?.accessToken) {
    cachedDriveAccessToken = oauthCred.accessToken;
  }
  if (result.user.emailVerified) {
    saveVerifiedSessionCache(result.user);
  }
  return result.user;
}

export async function connectGoogleDrive(user: User | null): Promise<string | null> {
  const provider = buildGoogleDriveProvider();
  if (!user) {
    const signed = await signInWithGoogle();
    void signed;
    return cachedDriveAccessToken;
  }
  const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  const result = hasGoogle
    ? await reauthenticateWithPopup(user, provider)
    : await linkWithPopup(user, provider);
  const oauthCred = GoogleAuthProvider.credentialFromResult(result);
  if (oauthCred?.accessToken) {
    cachedDriveAccessToken = oauthCred.accessToken;
  }
  return cachedDriveAccessToken;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (cred.user.emailVerified) {
    saveVerifiedSessionCache(cred.user);
  }
  return cred.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  if (password.length < 8) {
    throw new Error('Kata sandi minimal 8 karakter.');
  }
  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) });
  }
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function refreshAuthUser(user: User): Promise<User> {
  await user.reload();
  const refreshed = getFirebaseAuth().currentUser ?? user;
  if (refreshed.emailVerified) {
    saveVerifiedSessionCache(refreshed);
  }
  return refreshed;
}

export async function sendResetPassword(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function changeUserPassword(
  user: User,
  currentPassword: string,
  nextPassword: string
): Promise<void> {
  if (nextPassword.length < 8) {
    throw new Error('Kata sandi baru minimal 8 karakter.');
  }
  if (!user.email) {
    throw new Error('Akun ini tidak memiliki kredensial email.');
  }
  const cred = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, nextPassword);
}

export async function reauthenticateCurrentUser(
  user: User,
  passwordIfEmail?: string
): Promise<void> {
  const usesPassword = user.providerData.some((p) => p.providerId === 'password');
  if (usesPassword && user.email) {
    if (!passwordIfEmail) {
      throw new Error('Masukkan kata sandi Anda saat ini untuk konfirmasi.');
    }
    const cred = EmailAuthProvider.credential(user.email, passwordIfEmail);
    await reauthenticateWithCredential(user, cred);
    return;
  }
  const provider = buildGoogleDriveProvider();
  const cred = await reauthenticateWithPopup(user, provider);
  const oauthCred = GoogleAuthProvider.credentialFromResult(cred);
  if (oauthCred?.accessToken) {
    cachedDriveAccessToken = oauthCred.accessToken;
  }
}

export async function logoutUser(): Promise<void> {
  clearCachedDriveAccessToken();
  clearVerifiedSessionCache();
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export function formatFirebaseAuthError(
  error: unknown,
  fallback = 'Operasi autentikasi gagal.'
): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  const code = extractFirebaseAuthCode(error);
  const activeHost = getCurrentHostname();

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Metode masuk Email/Password belum diaktifkan di proyek Firebase ini. Aktifkan di Firebase Console → Authentication → Sign-in method.';
    case 'auth/unauthorized-domain':
      return activeHost
        ? `Domain "${activeHost}" belum terdaftar di Firebase Authentication. Tambahkan domain ini di Firebase Console → Authentication → Settings → Authorized domains.`
        : 'Domain situs ini belum diizinkan di Firebase Authentication. Tambahkan domain Anda di Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai.';
    case 'auth/email-already-in-use':
      return 'Alamat email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Sandi.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/popup-closed-by-user':
      return 'Jendela masuk Google ditutup sebelum proses selesai.';
    case 'auth/popup-blocked':
      return 'Popup login diblokir peramban. Izinkan popup atau gunakan tombol Masuk Tanpa Popup di bawah.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat sebelum mencoba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi jaringan ke server Firebase gagal. Periksa koneksi internet Anda.';
    default:
      return raw || fallback;
  }
}
