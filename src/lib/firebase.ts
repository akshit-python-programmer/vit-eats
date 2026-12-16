import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, connectAuthEmulator } from 'firebase/auth';
import { connectFirestoreEmulator, Firestore, getFirestore } from 'firebase/firestore';
import { createAuth } from './authInit';

/**
 * Firebase web config for the `picniic-cc869` project. Any EXPO_PUBLIC_FIREBASE_*
 * variable in `.env` (see `.env.example`) overrides the matching value here.
 * These values are not secrets: Firebase web config is meant to ship inside
 * the app. Security comes from firestore.rules.
 */
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyCaVThgQ7wtXHlA70SnD-yTtFHdx4MlTuw',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'picniic-cc869.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'picniic-cc869',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'picniic-cc869.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '825245011734',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:825245011734:web:334147ad84938d8aa6ca37',
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-TM4CQDRHMQ',
};

const useEmulator = process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATOR === '1';
const emulatorHost = process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST || 'localhost';

export const isFirebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

if (isFirebaseConfigured) {
  app = getApps()[0] ?? initializeApp(config);
  auth = createAuth(app);
  db = getFirestore(app);
  if (useEmulator) {
    connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, emulatorHost, 8080);
  }
  // Google Analytics only runs in a browser (the web build); isSupported()
  // is false on iOS/Android, where getAnalytics would throw.
  if (!useEmulator) {
    const firebaseApp = app;
    isAnalyticsSupported()
      .then((ok) => {
        if (ok) getAnalytics(firebaseApp);
      })
      .catch(() => {});
  }
}

export function firebase() {
  if (!auth || !db) throw new Error('Firebase is not configured. Copy .env.example to .env and fill it in.');
  return { auth, db };
}
