// Web build: the browser SDK persists the session in IndexedDB by default.
import { FirebaseApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';

export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
