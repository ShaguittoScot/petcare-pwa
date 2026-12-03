import { firebaseCredentials } from './firebase.credentials';
import { firebaseVapidKey } from './firebase.vapid';

export const environment = {
  production: false,
  firebase: firebaseCredentials,
  vapidKey: firebaseVapidKey,
  emulators: {
    enabled: false,
    authUrl: 'http://127.0.0.1:9099',
    firestoreHost: '127.0.0.1',
    firestorePort: 8080,
  },
} as const;
