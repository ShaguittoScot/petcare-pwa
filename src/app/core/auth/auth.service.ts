import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import {
  Auth,
  GoogleAuthProvider,
  User,
  authState,
  createUserWithEmailAndPassword,
  deleteUser,
  getRedirectResult,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from '@angular/fire/auth';
import { doc, getDoc, serverTimestamp, setDoc } from '@angular/fire/firestore';
import { filter, firstValueFrom, take } from 'rxjs';
import { FirebaseStatusService } from '../firebase/firebase-status.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';

export interface AuthUser {
  readonly uid: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly photoUrl: string | null;
}

export class FirebaseNotConfiguredError extends Error {
  constructor() {
    super(
      'Firebase aún no está configurado. Completa src/environments/firebase.credentials.ts o habilita los emuladores locales.',
    );
    this.name = 'FirebaseNotConfiguredError';
  }
}

function mapFirebaseUser(user: User | null): AuthUser | null {
  if (!user) {
    return null;
  }
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoUrl: user.photoURL,
  };
}

export function mapAuthError(error: unknown, fallback: string): Error {
  if (error instanceof FirebaseNotConfiguredError) {
    return error;
  }
  const code = (error as { code?: string } | null)?.code;
  switch (code) {
    case 'auth/email-already-in-use':
      return new Error('Ya existe una cuenta registrada con este correo electrónico.');
    case 'auth/weak-password':
      return new Error('La contraseña debe tener al menos 6 caracteres.');
    case 'auth/invalid-email':
      return new Error('El formato del correo electrónico no es válido.');
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return new Error('Correo o contraseña incorrectos.');
    case 'auth/too-many-requests':
      return new Error('Demasiados intentos. Espera unos minutos e intenta nuevamente.');
    case 'auth/network-request-failed':
      return new Error('Sin conexión a internet. Verifica tu red e intenta nuevamente.');
    case 'auth/operation-not-allowed':
      return new Error('Este método de acceso no está habilitado en Firebase Console.');
    case 'auth/unauthorized-domain':
      return new Error(
        'Este dominio no está autorizado en Firebase Authentication. Agrégalo en Firebase Console.',
      );
    case 'auth/account-exists-with-different-credential':
      return new Error(
        'Ya existe una cuenta con este correo usando otro método de inicio de sesión.',
      );
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return new Error('Se canceló el inicio de sesión con Google.');
    default:
      return error instanceof Error ? error : new Error(fallback);
  }
}

export function resolveSafeRedirectUrl(candidate: string | null | undefined): string {
  if (candidate && candidate.startsWith('/') && !candidate.startsWith('//')) {
    return candidate;
  }
  return '/inicio';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(Auth, { optional: true });
  private readonly firebaseStatus = inject(FirebaseStatusService);
  private readonly firestoreBase = inject(FirestoreBaseService);

  readonly user = signal<AuthUser | null>(null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isReady = this.firebaseStatus.isReady;
  readonly isInitialized = signal<boolean>(this.auth === null);
  readonly redirectError = signal<string | null>(null);

  private readonly initialized$ = toObservable(this.isInitialized);
  private readonly redirectRecoveryPromise: Promise<void>;
  private authStateResolved = this.auth === null;

  constructor() {
    if (this.auth) {
      const authInstance = this.auth;
      this.redirectRecoveryPromise = this.recoverRedirectSession(authInstance);

      authState(authInstance)
        .pipe(takeUntilDestroyed())
        .subscribe((firebaseUser) => {
          this.user.set(mapFirebaseUser(firebaseUser));
          this.authStateResolved = true;
          this.isInitialized.set(true);
        });
    } else {
      this.redirectRecoveryPromise = Promise.resolve();
    }
  }

  async waitForAuthReady(): Promise<void> {
    await this.redirectRecoveryPromise;
    if (this.authStateResolved && this.isInitialized()) {
      return;
    }
    await firstValueFrom(this.initialized$.pipe(filter(Boolean), take(1)));
  }

  private async recoverRedirectSession(authInstance: Auth): Promise<void> {
    try {
      const cred = await getRedirectResult(authInstance);
      if (cred?.user) {
        this.user.set(mapFirebaseUser(cred.user));
        await this.ensureUserProfile(cred.user).catch(() => undefined);
      }
    } catch (error) {
      const mapped = mapAuthError(error, 'No se pudo completar el inicio de sesión con Google.');
      this.redirectError.set(mapped.message);
    }
  }

  async registerWithEmail(email: string, password: string, displayName: string): Promise<AuthUser> {
    const auth = this.requireAuth();
    const cleanName = displayName.trim();
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (cleanName) {
        await updateProfile(credential.user, { displayName: cleanName });
      }
      try {
        await this.createInitialUserProfile(credential.user, cleanName);
      } catch {
        // Evita cuentas Auth huérfanas sin perfil en Firestore
        await deleteUser(credential.user).catch(() => undefined);
        throw new Error('No se pudo crear tu perfil en la base de datos. Intenta nuevamente.');
      }
      const mapped = mapFirebaseUser(credential.user);
      if (!mapped) {
        throw new Error('No se pudo obtener el usuario registrado.');
      }
      this.user.set(mapped);
      return mapped;
    } catch (error) {
      throw mapAuthError(error, 'No se pudo completar el registro.');
    }
  }

  async loginWithEmail(email: string, password: string): Promise<AuthUser> {
    const auth = this.requireAuth();
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await this.ensureUserProfile(credential.user);
      const mapped = mapFirebaseUser(credential.user);
      if (!mapped) {
        throw new Error('No se pudo obtener la sesión del usuario.');
      }
      this.user.set(mapped);
      return mapped;
    } catch (error) {
      throw mapAuthError(error, 'No se pudo iniciar sesión.');
    }
  }

  async loginWithGoogle(): Promise<void> {
    const auth = this.requireAuth();
    this.redirectError.set(null);
    const provider = new GoogleAuthProvider();
    try {
      const credential = await signInWithPopup(auth, provider);
      await this.ensureUserProfile(credential.user).catch(() => undefined);
      this.user.set(mapFirebaseUser(credential.user));
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          throw mapAuthError(redirectErr, 'No se pudo iniciar sesión con Google.');
        }
      }
      throw mapAuthError(error, 'No se pudo iniciar sesión con Google.');
    }
  }

  clearRedirectError(): void {
    this.redirectError.set(null);
  }

  async sendPasswordReset(email: string): Promise<void> {
    const auth = this.requireAuth();
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      // No revelar si el correo existe en el sistema
      if (code === 'auth/user-not-found') {
        return;
      }
      throw mapAuthError(error, 'No se pudo enviar el correo de recuperación.');
    }
  }

  async syncDisplayName(displayName: string): Promise<void> {
    const auth = this.requireAuth();
    const current = auth.currentUser;
    if (!current) {
      throw new Error('No hay sesión activa.');
    }
    await updateProfile(current, { displayName });
    this.user.set(mapFirebaseUser(current));
  }

  async logout(): Promise<void> {
    const auth = this.requireAuth();
    try {
      await signOut(auth);
      this.user.set(null);
    } catch (error) {
      throw mapAuthError(error, 'No se pudo cerrar la sesión.');
    }
  }

  private async createInitialUserProfile(user: User, displayName: string): Promise<void> {
    if (!this.firestoreBase.isReady()) {
      return;
    }
    const ref = this.firestoreBase.userDocRef(user.uid);
    await setDoc(ref, {
      email: user.email ?? '',
      displayName: displayName || user.displayName || 'Propietario',
      photoUrl: user.photoURL ?? null,
      preferredLocale: 'es',
      reminderLeadDays: 7,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } as never);
  }

  private async ensureUserProfile(user: User): Promise<void> {
    if (!this.firestoreBase.isReady()) {
      return;
    }
    const ref = doc(this.firestoreBase.userDocRef(user.uid).firestore, `users/${user.uid}`);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await this.createInitialUserProfile(user, user.displayName ?? 'Propietario');
    }
  }

  private requireAuth(): Auth {
    if (!this.auth || !this.firebaseStatus.isReady()) {
      throw new FirebaseNotConfiguredError();
    }
    return this.auth;
  }
}
