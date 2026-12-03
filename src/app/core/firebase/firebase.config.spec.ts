import { TestBed } from '@angular/core/testing';
import {
  FIREBASE_STATUS_SNAPSHOT,
  isFirebaseConfigured,
  providePetCareFirebase,
  resolveFirebaseMode,
} from './firebase.config';
import { FirebaseStatusService } from './firebase-status.service';

describe('Firebase Config & Status (Fase 7)', () => {
  const placeholderConfig = {
    apiKey: 'PEGA_AQUI_TU_API_KEY',
    authDomain: 'PEGA_AQUI_TU_AUTH_DOMAIN',
    projectId: 'PEGA_AQUI_TU_PROJECT_ID',
    storageBucket: 'PEGA_AQUI_TU_STORAGE_BUCKET',
    messagingSenderId: 'PEGA_AQUI_TU_MESSAGING_SENDER_ID',
    appId: 'PEGA_AQUI_TU_APP_ID',
  };

  const completeConfig = {
    apiKey: 'test-key-value',
    authDomain: 'demo.firebaseapp.com',
    projectId: 'demo-project',
    storageBucket: 'demo.appspot.com',
    messagingSenderId: '123456',
    appId: '1:123456:web:abc',
  };

  it('detects placeholder or empty credentials as unconfigured', () => {
    expect(isFirebaseConfigured(null)).toBe(false);
    expect(isFirebaseConfigured(undefined)).toBe(false);
    expect(isFirebaseConfigured(placeholderConfig)).toBe(false);
    expect(isFirebaseConfigured({ ...completeConfig, apiKey: '   ' })).toBe(false);
    expect(isFirebaseConfigured(completeConfig)).toBe(true);
  });

  it('resolves FirebaseMode according to credentials and emulator flag', () => {
    expect(resolveFirebaseMode(placeholderConfig, false)).toBe('unconfigured');
    expect(resolveFirebaseMode(placeholderConfig, true)).toBe('emulator');
    expect(resolveFirebaseMode(completeConfig, false)).toBe('cloud');
  });

  it('provides only status snapshot when unconfigured and full providers when emulator/cloud', () => {
    const emulatorCfg = {
      enabled: false,
      authUrl: 'http://127.0.0.1:9099',
      firestoreHost: '127.0.0.1',
      firestorePort: 8080,
    };

    const unconfiguredProviders = providePetCareFirebase(placeholderConfig, emulatorCfg);
    expect(unconfiguredProviders.length).toBe(1);

    const emulatorProviders = providePetCareFirebase(placeholderConfig, {
      ...emulatorCfg,
      enabled: true,
    });
    expect(emulatorProviders.length).toBe(4);

    const cloudProviders = providePetCareFirebase(completeConfig, emulatorCfg);
    expect(cloudProviders.length).toBe(4);
  });

  it('FirebaseStatusService reflects unconfigured state safely', () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: FIREBASE_STATUS_SNAPSHOT,
          useValue: { mode: 'unconfigured', hasValidCredentials: false },
        },
      ],
    });

    const status = TestBed.inject(FirebaseStatusService);
    expect(status.mode()).toBe('unconfigured');
    expect(status.hasValidCredentials()).toBe(false);
    expect(status.isReady()).toBe(false);
    expect(status.isUsingEmulators()).toBe(false);
  });
});
