import { Injectable, computed, inject, signal } from '@angular/core';
import { FIREBASE_STATUS_SNAPSHOT, FirebaseMode } from './firebase.config';

@Injectable({ providedIn: 'root' })
export class FirebaseStatusService {
  private readonly snapshot = inject(FIREBASE_STATUS_SNAPSHOT);

  readonly mode = signal<FirebaseMode>(this.snapshot.mode);
  readonly hasValidCredentials = signal<boolean>(this.snapshot.hasValidCredentials);
  readonly isReady = computed(() => this.mode() !== 'unconfigured');
  readonly isUsingEmulators = computed(() => this.mode() === 'emulator');
}
