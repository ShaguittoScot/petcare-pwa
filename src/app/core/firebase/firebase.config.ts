import { EnvironmentProviders, InjectionToken, Provider } from '@angular/core';
import { FirebaseOptions, getApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { connectAuthEmulator, getAuth, provideAuth } from '@angular/fire/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  provideFirestore,
} from '@angular/fire/firestore';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';

export type FirebaseMode = 'unconfigured' | 'emulator' | 'cloud';

export interface FirebaseEmulatorConfig {
  readonly enabled: boolean;
  readonly authUrl: string;
  readonly firestoreHost: string;
  readonly firestorePort: number;
}

export interface FirebaseStatusSnapshot {
  readonly mode: FirebaseMode;
  readonly hasValidCredentials: boolean;
}

export const FIREBASE_STATUS_SNAPSHOT = new InjectionToken<FirebaseStatusSnapshot>(
  'FIREBASE_STATUS_SNAPSHOT',
  {
    providedIn: 'root',
    factory: () => ({ mode: 'unconfigured', hasValidCredentials: false }),
  },
);

const PLACEHOLDER_PREFIX = 'PEGA_AQUI_TU_';

export function isFirebaseConfigured(options: FirebaseOptions | null | undefined): boolean {
  if (!options) {
    return false;
  }

  const requiredKeys: (keyof FirebaseOptions)[] = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return requiredKeys.every((key) => {
    const value = options[key];
    return (
      typeof value === 'string' && value.trim().length > 0 && !value.includes(PLACEHOLDER_PREFIX)
    );
  });
}

export function resolveFirebaseMode(
  options: FirebaseOptions | null | undefined,
  emulatorsEnabled: boolean,
): FirebaseMode {
  if (emulatorsEnabled) {
    return 'emulator';
  }
  return isFirebaseConfigured(options) ? 'cloud' : 'unconfigured';
}

export function providePetCareFirebase(
  options: FirebaseOptions,
  emulators: FirebaseEmulatorConfig,
): (Provider | EnvironmentProviders)[] {
  const hasValidCredentials = isFirebaseConfigured(options);
  const mode = resolveFirebaseMode(options, emulators.enabled);

  const statusProvider: Provider = {
    provide: FIREBASE_STATUS_SNAPSHOT,
    useValue: { mode, hasValidCredentials },
  };

  if (mode === 'unconfigured') {
    return [statusProvider];
  }

  const resolvedOptions: FirebaseOptions =
    mode === 'emulator' && !hasValidCredentials
      ? {
          projectId: 'demo-petcare',
          apiKey: 'demo-api-key',
          authDomain: 'demo-petcare.firebaseapp.com',
        }
      : options;

  return [
    statusProvider,
    provideFirebaseApp(() => initializeApp(resolvedOptions)),
    provideAuth(() => {
      const auth = getAuth();
      if (mode === 'emulator') {
        connectAuthEmulator(auth, emulators.authUrl, { disableWarnings: true });
      }
      return auth;
    }),
    provideFirestore(() => {
      const app = getApp();
      if (mode === 'emulator') {
        const firestore = getFirestore(app);
        connectFirestoreEmulator(firestore, emulators.firestoreHost, emulators.firestorePort);
        return firestore;
      }
      return initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    }),
    ...(mode === 'cloud' && typeof window !== 'undefined' && 'Notification' in window
      ? [provideMessaging(() => getMessaging())]
      : []),
  ];
}
