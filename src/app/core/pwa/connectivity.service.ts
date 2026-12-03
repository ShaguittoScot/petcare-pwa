import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConnectivityService {
  private readonly destroyRef = inject(DestroyRef);

  readonly isOnline = signal<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  readonly pendingWrites = signal<number>(0);
  readonly hasPendingSync = computed(() => this.pendingWrites() > 0);

  constructor() {
    if (typeof window === 'undefined') {
      return;
    }

    const onOnline = () => this.isOnline.set(true);
    const onOffline = () => this.isOnline.set(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    });
  }

  /**
   * Ejecuta una escritura compatible con persistencia offline de Firestore.
   * Con conexión espera confirmación del servidor; sin conexión libera la UI
   * tras el encolado local y mantiene `pendingWrites` activo hasta sincronizar.
   */
  async runOfflineSafeWrite<T>(writePromise: Promise<T>, offlineFallback: T): Promise<T> {
    this.pendingWrites.update((n) => n + 1);
    const tracked = writePromise.finally(() => {
      this.pendingWrites.update((n) => Math.max(0, n - 1));
    });

    if (this.isOnline()) {
      return tracked;
    }

    tracked.catch(() => undefined);
    await new Promise((resolve) => setTimeout(resolve, 50));
    return offlineFallback;
  }
}
