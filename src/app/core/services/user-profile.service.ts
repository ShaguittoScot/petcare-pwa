import { Injectable, inject } from '@angular/core';
import { docData, serverTimestamp, updateDoc } from '@angular/fire/firestore';
import { Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { UserProfile } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly authService = inject(AuthService);
  private readonly firestoreBase = inject(FirestoreBaseService);

  watchMyProfile(): Observable<UserProfile | null> {
    const uid = this.authService.user()?.uid;
    if (!uid || !this.firestoreBase.isReady()) {
      return of(null);
    }
    return docData(this.firestoreBase.userDocRef(uid)) as Observable<UserProfile | null>;
  }

  async updateDisplayName(displayName: string): Promise<void> {
    const uid = this.authService.user()?.uid;
    if (!uid || !this.firestoreBase.isReady()) {
      throw new Error('Debes iniciar sesión para actualizar tu perfil.');
    }
    const trimmed = displayName.trim();
    if (trimmed.length < 1 || trimmed.length > 80) {
      throw new Error('El nombre debe tener entre 1 y 80 caracteres.');
    }
    await updateDoc(this.firestoreBase.userDocRef(uid), {
      displayName: trimmed,
      updatedAt: serverTimestamp(),
    });
    await this.authService.syncDisplayName(trimmed);
  }
}
