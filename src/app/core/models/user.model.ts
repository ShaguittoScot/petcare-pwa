import { Timestamp } from '@angular/fire/firestore';

export interface UserProfile {
  readonly email: string;
  readonly displayName: string;
  readonly photoUrl: string | null;
  readonly preferredLocale: 'es';
  readonly reminderLeadDays: number;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}
