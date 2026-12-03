import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Messaging } from '@angular/fire/messaging';
import { AuthService, AuthUser } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { ConnectivityService } from '../pwa/connectivity.service';
import {
  PushNotificationService,
  computeTokenId,
  isVapidKeyConfigured,
} from './push-notification.service';

describe('PushNotificationService (FCM)', () => {
  const userSignal = signal<AuthUser | null>(null);
  const readySignal = signal(true);
  const onlineSignal = signal(true);

  beforeEach(() => {
    userSignal.set(null);
    readySignal.set(true);
    onlineSignal.set(true);
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        { provide: Messaging, useValue: null },
        { provide: AuthService, useValue: { user: userSignal } },
        {
          provide: FirestoreBaseService,
          useValue: { isReady: readySignal, fcmTokenDocRef: () => null },
        },
        { provide: ConnectivityService, useValue: { isOnline: onlineSignal } },
      ],
    });
  });

  it('validates VAPID key placeholders and computes deterministic token IDs', async () => {
    expect(isVapidKeyConfigured(undefined)).toBe(false);
    expect(isVapidKeyConfigured('')).toBe(false);
    expect(isVapidKeyConfigured('PEGA_AQUI_TU_VAPID_KEY_PUBLICA')).toBe(false);
    expect(isVapidKeyConfigured('BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFg')).toBe(true);

    const id1 = await computeTokenId('sample-token-abc');
    const id2 = await computeTokenId('sample-token-abc');
    const id3 = await computeTokenId('sample-token-xyz');
    expect(id1).toBe(id2);
    expect(id1).not.toBe(id3);
    expect(id1.length).toBeGreaterThan(10);
  });

  it('does not request permissions on initialization and reports unsupported/offline safely', async () => {
    const service = TestBed.inject(PushNotificationService);
    expect(service.isEnabled()).toBe(false);
    expect(service.foregroundNotification()).toBeNull();

    await service.enableNotifications();
    expect(service.errorMessage()).toBeTruthy();

    service.foregroundNotification.set({
      title: 'PetCare',
      body: 'Prueba',
      url: '/recordatorios',
    });
    service.dismissForegroundNotification();
    expect(service.foregroundNotification()).toBeNull();
  });
});
