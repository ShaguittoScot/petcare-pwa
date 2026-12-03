import { Timestamp } from '@angular/fire/firestore';

export interface FcmTokenDocument {
  readonly id?: string;
  readonly token: string;
  readonly platform: 'web';
  readonly enabled: boolean;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface ForegroundPushNotice {
  readonly title: string;
  readonly body: string;
  readonly url: string;
}
