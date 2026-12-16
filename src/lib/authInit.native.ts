// iOS / Android: keep the user signed in across app restarts using AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp } from 'firebase/app';
import { Auth, initializeAuth } from 'firebase/auth';
// Only the React Native build of @firebase/auth has this (typed in src/types/firebase-rn.d.ts).
import { getReactNativePersistence } from '@firebase/auth';

export function createAuth(app: FirebaseApp): Auth {
  return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
}
