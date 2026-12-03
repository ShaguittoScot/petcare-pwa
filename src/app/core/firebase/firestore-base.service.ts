import { Injectable, inject } from '@angular/core';
import {
  CollectionReference,
  DocumentReference,
  Firestore,
  collection,
  doc,
} from '@angular/fire/firestore';
import { FirebaseNotConfiguredError } from '../auth/auth.service';
import { HealthRecordKind } from '../models/health.model';
import { FcmTokenDocument } from '../models/notification.model';
import { Pet } from '../models/pet.model';
import { ReminderDocument } from '../models/reminder.model';
import { UserProfile } from '../models/user.model';
import { FirebaseStatusService } from './firebase-status.service';

@Injectable({ providedIn: 'root' })
export class FirestoreBaseService {
  private readonly firestore = inject(Firestore, { optional: true });
  private readonly firebaseStatus = inject(FirebaseStatusService);

  readonly isReady = this.firebaseStatus.isReady;

  userDocRef(uid: string): DocumentReference<UserProfile> {
    const fs = this.requireFirestore();
    return doc(fs, `users/${uid}`) as DocumentReference<UserProfile>;
  }

  petsCollectionRef(uid: string): CollectionReference<Pet> {
    const fs = this.requireFirestore();
    return collection(fs, `users/${uid}/pets`) as CollectionReference<Pet>;
  }

  petDocRef(uid: string, petId: string): DocumentReference<Pet> {
    const fs = this.requireFirestore();
    return doc(fs, `users/${uid}/pets/${petId}`) as DocumentReference<Pet>;
  }

  healthCollectionRef<T>(
    uid: string,
    petId: string,
    kind: HealthRecordKind,
  ): CollectionReference<T> {
    const fs = this.requireFirestore();
    return collection(fs, `users/${uid}/pets/${petId}/${kind}`) as CollectionReference<T>;
  }

  healthDocRef<T>(
    uid: string,
    petId: string,
    kind: HealthRecordKind,
    recordId: string,
  ): DocumentReference<T> {
    const fs = this.requireFirestore();
    return doc(fs, `users/${uid}/pets/${petId}/${kind}/${recordId}`) as DocumentReference<T>;
  }

  remindersCollectionRef(uid: string): CollectionReference<ReminderDocument> {
    const fs = this.requireFirestore();
    return collection(fs, `users/${uid}/reminders`) as CollectionReference<ReminderDocument>;
  }

  reminderDocRef(uid: string, reminderId: string): DocumentReference<ReminderDocument> {
    const fs = this.requireFirestore();
    return doc(fs, `users/${uid}/reminders/${reminderId}`) as DocumentReference<ReminderDocument>;
  }

  fcmTokensCollectionRef(uid: string): CollectionReference<FcmTokenDocument> {
    const fs = this.requireFirestore();
    return collection(fs, `users/${uid}/fcmTokens`) as CollectionReference<FcmTokenDocument>;
  }

  fcmTokenDocRef(uid: string, tokenId: string): DocumentReference<FcmTokenDocument> {
    const fs = this.requireFirestore();
    return doc(fs, `users/${uid}/fcmTokens/${tokenId}`) as DocumentReference<FcmTokenDocument>;
  }

  private requireFirestore(): Firestore {
    if (!this.firestore || !this.firebaseStatus.isReady()) {
      throw new FirebaseNotConfiguredError();
    }
    return this.firestore;
  }
}
