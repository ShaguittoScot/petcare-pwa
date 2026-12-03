import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { FirebaseStatusService } from '../firebase/firebase-status.service';
import {
  AuthService,
  FirebaseNotConfiguredError,
  mapAuthError,
  resolveSafeRedirectUrl,
} from './auth.service';

describe('AuthService (Fase 9)', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: null },
        {
          provide: FirebaseStatusService,
          useValue: { isReady: signal(false) },
        },
        {
          provide: FirestoreBaseService,
          useValue: {
            isReady: signal(false),
            userDocRef: () => null,
          },
        },
      ],
    });
  });

  it('initializes as ready and unauthenticated when Firebase Auth is unavailable', async () => {
    const service = TestBed.inject(AuthService);
    await service.waitForAuthReady();

    expect(service.isReady()).toBe(false);
    expect(service.isInitialized()).toBe(true);
    expect(service.isAuthenticated()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('waitForAuthReady waits for isInitialized outside an injection context without NG0203', async () => {
    const service = TestBed.inject(AuthService);
    service.isInitialized.set(false);

    const readyPromise = service.waitForAuthReady();
    setTimeout(() => service.isInitialized.set(true), 10);

    await expect(readyPromise).resolves.toBeUndefined();
  });

  it('throws FirebaseNotConfiguredError when auth operations are called without Firebase Auth', async () => {
    const service = TestBed.inject(AuthService);

    await expect(
      service.registerWithEmail('ana@example.com', 'secret123', 'Ana'),
    ).rejects.toBeInstanceOf(FirebaseNotConfiguredError);
    await expect(service.loginWithEmail('ana@example.com', 'secret123')).rejects.toBeInstanceOf(
      FirebaseNotConfiguredError,
    );
    await expect(service.loginWithGoogle()).rejects.toBeInstanceOf(FirebaseNotConfiguredError);
    await expect(service.sendPasswordReset('ana@example.com')).rejects.toBeInstanceOf(
      FirebaseNotConfiguredError,
    );
    await expect(service.logout()).rejects.toBeInstanceOf(FirebaseNotConfiguredError);
  });

  it('resolves safe redirect URLs and maps Google OAuth errors cleanly', () => {
    expect(resolveSafeRedirectUrl('/mascotas')).toBe('/mascotas');
    expect(resolveSafeRedirectUrl('//evil.com')).toBe('/inicio');
    expect(resolveSafeRedirectUrl('https://evil.com')).toBe('/inicio');
    expect(resolveSafeRedirectUrl(null)).toBe('/inicio');

    expect(mapAuthError({ code: 'auth/unauthorized-domain' }, 'fallback').message).toContain(
      'dominio no está autorizado',
    );
    expect(mapAuthError({ code: 'auth/popup-closed-by-user' }, 'fallback').message).toContain(
      'canceló',
    );
  });
});
