import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  User,
} from 'firebase/auth';
import { getFirebaseAuth } from './firebaseClient';

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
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
  return getFirebaseAuth().currentUser ?? user;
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
  const provider = new GoogleAuthProvider();
  await reauthenticateWithPopup(user, provider);
}

export async function logoutUser(): Promise<void> {
  const auth = getFirebaseAuth();
  await signOut(auth);
}
