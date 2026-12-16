import {
  deleteUser,
  onIdTokenChanged,
  signOut as fbSignOut,
  User,
} from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { firebase, isFirebaseConfigured } from '../lib/firebase';
import { googleSignIn, googleReauthenticate } from '../lib/google';
import { guessFromEmail, isVitEmail, normaliseEmail } from '../lib/vitEmail';

export type DietPref = 'any' | 'veg' | 'nonveg';

export interface Profile {
  name: string;
  regNo: string;
  hostel: string;
  phone: string;
  diet: DietPref;
  role: 'student';
  batch?: string;
  email: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type EditableProfile = Pick<Profile, 'name' | 'regNo' | 'hostel' | 'phone' | 'diet'>;

type Ctx = {
  configured: boolean;
  initialising: boolean;
  user: User | null;
  profile: Profile | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (p: EditableProfile) => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<Ctx | null>(null);

async function allowed(user: User) {
  const { claims, signInProvider } = await user.getIdTokenResult();
  return signInProvider === 'google.com' && claims.email_verified === true
    && typeof claims.email === 'string' && isVitEmail(claims.email)
    && claims.email === user.email;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Keyed by uid so a stale profile never shows after switching accounts.
  const [profileDoc, setProfileDoc] = useState<{ uid: string; data: Profile | null } | null>(null);
  const [initialising, setInitialising] = useState(isFirebaseConfigured);

  // Track the signed-in user.
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { auth } = firebase();
    let revision = 0;
    const unsubscribe = onIdTokenChanged(auth, async (u) => {
      const current = ++revision;
      const valid = u && await allowed(u).catch(() => false);
      if (current !== revision || auth.currentUser !== u) return;
      setUser(valid ? u : null);
      setInitialising(false);
      if (u && !valid) await fbSignOut(auth);
    });
    return () => {
      revision++;
      unsubscribe();
    };
  }, []);

  // Live profile document, only once the email is verified (rules require it).
  useEffect(() => {
    if (!user) return;
    const { db } = firebase();
    const ref = doc(db, 'users', user.uid);
    return onSnapshot(
      ref,
      async (snap) => {
        if (snap.exists()) {
          setProfileDoc({ uid: user.uid, data: snap.data() as Profile });
        } else {
          // First verified sign-in: create the profile from what the email tells us.
          const email = normaliseEmail(user.email ?? '');
          const guess = guessFromEmail(email);
          const fresh: Record<string, unknown> = {
            name: guess.name,
            regNo: '',
            hostel: '',
            phone: '',
            diet: 'any',
            role: 'student',
            email,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (guess.batch) fresh.batch = guess.batch;
          await setDoc(ref, fresh).catch(() => {});
        }
      },
      () => setProfileDoc({ uid: user.uid, data: null }),
    );
  }, [user]);

  const profile = user && profileDoc?.uid === user.uid ? profileDoc.data : null;

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await googleSignIn(firebase().auth);
      if (result && !(await allowed(result.user))) {
        throw new Error('Choose your verified @vitstudent.ac.in Google account.');
      }
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(firebase().auth);
  }, []);

  const saveProfile = useCallback(
    async (p: EditableProfile) => {
      if (!user) return;
      await setDoc(
        doc(firebase().db, 'users', user.uid),
        {
          name: p.name.trim(),
          regNo: p.regNo.trim().toUpperCase(),
          hostel: p.hostel.trim(),
          phone: p.phone.trim(),
          diet: p.diet,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    },
    [user],
  );

  const deleteAccount = useCallback(
    async () => {
      const u = firebase().auth.currentUser;
      if (!u || !u.email) return;
      await googleReauthenticate(u);
      await deleteDoc(doc(firebase().db, 'users', u.uid));
      await deleteUser(u);
    },
    [],
  );

  return (
    <AuthContext.Provider
      value={{
        configured: isFirebaseConfigured,
        initialising,
        user,
        profile,
        signInWithGoogle,
        signOut,
        saveProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
