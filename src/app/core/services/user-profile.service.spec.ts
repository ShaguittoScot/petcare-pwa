import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { UserProfileService } from './user-profile.service';

describe('UserProfileService (Fase 9)', () => {
  const userSignal = signal<AuthUser | null>(null);
  const readySignal = signal(true);

  beforeEach(() => {
    userSignal.set(null);
    readySignal.set(true);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            user: userSignal,
            syncDisplayName: vi.fn(async () => undefined),
          },
        },
        {
          provide: FirestoreBaseService,
          useValue: {
            isReady: readySignal,
            userDocRef: vi.fn(),
          },
        },
      ],
    });
  });

  it('emits null when user is not authenticated', async () => {
    const service = TestBed.inject(UserProfileService);
    const profile = await firstValueFrom(service.watchMyProfile());
    expect(profile).toBeNull();
  });

  it('rejects updateDisplayName when user is not authenticated', async () => {
    const service = TestBed.inject(UserProfileService);
    await expect(service.updateDisplayName('Ana')).rejects.toThrow(
      'Debes iniciar sesión para actualizar tu perfil.',
    );
  });

  it('validates displayName length before writing', async () => {
    userSignal.set({
      uid: 'uid-1',
      email: 'ana@example.com',
      displayName: 'Ana',
      photoUrl: null,
    });
    const service = TestBed.inject(UserProfileService);

    await expect(service.updateDisplayName('   ')).rejects.toThrow(
      'El nombre debe tener entre 1 y 80 caracteres.',
    );
    await expect(service.updateDisplayName('A'.repeat(81))).rejects.toThrow(
      'El nombre debe tener entre 1 y 80 caracteres.',
    );
  });
});
