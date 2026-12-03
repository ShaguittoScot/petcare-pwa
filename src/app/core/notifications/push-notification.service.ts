import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { deleteDoc, getDoc, serverTimestamp, setDoc, updateDoc } from '@angular/fire/firestore';
import { Messaging, deleteToken, getToken, onMessage } from '@angular/fire/messaging';
import { environment } from '../../../environments/environment';
import { AuthService, resolveSafeRedirectUrl } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { ForegroundPushNotice } from '../models/notification.model';
import { ConnectivityService } from '../pwa/connectivity.service';

const TOKEN_STORAGE_KEY = 'petcare_fcm_token_id';
const VAPID_PLACEHOLDER_PREFIX = 'PEGA_AQUI_TU_';
const MESSAGING_SW_PATH = '/firebase-messaging-sw.js';
const MESSAGING_SW_SCOPE = '/firebase-cloud-messaging-push-scope';

export function isVapidKeyConfigured(key: string | null | undefined): boolean {
  return (
    typeof key === 'string' && key.trim().length > 0 && !key.includes(VAPID_PLACEHOLDER_PREFIX)
  );
}

export async function computeTokenId(token: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 40);
  }
  return token.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}

@Injectable({ providedIn: 'root' })
export class PushNotificationService {
  private readonly messaging = inject(Messaging, { optional: true });
  private readonly authService = inject(AuthService);
  private readonly firestoreBase = inject(FirestoreBaseService);
  private readonly connectivity = inject(ConnectivityService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isSupported = signal<boolean>(this.detectBrowserSupport());
  readonly permission = signal<NotificationPermission | 'unsupported'>(this.readPermission());
  readonly isVapidConfigured = computed(() => isVapidKeyConfigured(environment.vapidKey));
  readonly activeTokenId = signal<string | null>(this.readStoredTokenId());
  readonly isEnabled = computed(
    () => this.permission() === 'granted' && this.activeTokenId() !== null,
  );
  readonly busy = signal<boolean>(false);
  readonly statusMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly foregroundNotification = signal<ForegroundPushNotice | null>(null);

  private unsubscribeOnMessage: (() => void) | null = null;

  constructor() {
    if (this.messaging && this.permission() === 'granted') {
      this.attachForegroundListener();
    }
    this.destroyRef.onDestroy(() => {
      this.unsubscribeOnMessage?.();
      this.unsubscribeOnMessage = null;
    });
  }

  async enableNotifications(): Promise<void> {
    this.errorMessage.set(null);
    this.statusMessage.set(null);

    if (!this.isSupported()) {
      this.errorMessage.set(
        'Este navegador o contexto no es compatible con notificaciones Push Web (requiere HTTPS).',
      );
      return;
    }
    if (!this.connectivity.isOnline()) {
      this.errorMessage.set('Necesitas conexión a Internet para activar las notificaciones Push.');
      return;
    }
    const uid = this.authService.user()?.uid;
    if (!uid || !this.firestoreBase.isReady() || !this.messaging) {
      this.errorMessage.set('Debes tener una sesión activa y Firebase configurado.');
      return;
    }
    if (!this.isVapidConfigured()) {
      this.errorMessage.set(
        'Falta configurar la clave pública VAPID en src/environments/firebase.vapid.ts.',
      );
      return;
    }

    this.busy.set(true);
    try {
      const result = await Notification.requestPermission();
      this.permission.set(result);

      if (result === 'denied') {
        this.errorMessage.set(
          'Permiso denegado en el navegador. Habilítalo manualmente en la configuración del sitio.',
        );
        return;
      }
      if (result !== 'granted') {
        this.statusMessage.set('No se otorgó permiso para notificaciones.');
        return;
      }

      const registration = await navigator.serviceWorker.register(MESSAGING_SW_PATH, {
        scope: MESSAGING_SW_SCOPE,
      });

      const token = await getToken(this.messaging, {
        vapidKey: environment.vapidKey,
        serviceWorkerRegistration: registration,
      });

      if (!token) {
        this.errorMessage.set('No se pudo obtener el token de mensajería del navegador.');
        return;
      }

      const tokenId = await computeTokenId(token);
      await this.saveToken(uid, tokenId, token);
      this.storeTokenId(tokenId);
      this.attachForegroundListener();
      this.statusMessage.set('Notificaciones Push activadas para este dispositivo.');
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'No pudimos activar las notificaciones Push. Intenta nuevamente.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  async disableNotifications(): Promise<void> {
    this.errorMessage.set(null);
    this.statusMessage.set(null);
    this.busy.set(true);

    try {
      if (this.messaging) {
        await deleteToken(this.messaging).catch(() => undefined);
      }
      await this.cleanupTokenOnLogout();
      this.unsubscribeOnMessage?.();
      this.unsubscribeOnMessage = null;
      this.statusMessage.set('Notificaciones Push desactivadas en este dispositivo.');
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error ? error.message : 'No se pudieron desactivar las notificaciones.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  async cleanupTokenOnLogout(): Promise<void> {
    const tokenId = this.activeTokenId();
    const uid = this.authService.user()?.uid;
    this.storeTokenId(null);

    if (!tokenId || !uid || !this.firestoreBase.isReady()) {
      return;
    }
    await deleteDoc(this.firestoreBase.fcmTokenDocRef(uid, tokenId)).catch(() => undefined);
  }

  dismissForegroundNotification(): void {
    this.foregroundNotification.set(null);
  }

  private async saveToken(uid: string, tokenId: string, token: string): Promise<void> {
    const ref = this.firestoreBase.fcmTokenDocRef(uid, tokenId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        token,
        platform: 'web',
        enabled: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        token,
        platform: 'web',
        enabled: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      } as never);
    }
  }

  private attachForegroundListener(): void {
    if (!this.messaging || this.unsubscribeOnMessage) {
      return;
    }
    this.unsubscribeOnMessage = onMessage(this.messaging, (payload) => {
      const title = payload.notification?.title ?? payload.data?.['title'] ?? 'PetCare';
      const body =
        payload.notification?.body ?? payload.data?.['body'] ?? 'Tienes una nueva notificación.';
      const rawUrl = payload.data?.['url'] ?? payload.fcmOptions?.link;
      this.foregroundNotification.set({
        title,
        body,
        url: resolveSafeRedirectUrl(rawUrl ?? '/recordatorios'),
      });
    });
  }

  private detectBrowserSupport(): boolean {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return false;
    }
    return (
      window.isSecureContext &&
      'Notification' in window &&
      'serviceWorker' in navigator &&
      'PushManager' in window
    );
  }

  private readPermission(): NotificationPermission | 'unsupported' {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  }

  private readStoredTokenId(): string | null {
    if (typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private storeTokenId(tokenId: string | null): void {
    this.activeTokenId.set(tokenId);
    if (typeof localStorage === 'undefined') {
      return;
    }
    if (tokenId) {
      localStorage.setItem(TOKEN_STORAGE_KEY, tokenId);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
}
