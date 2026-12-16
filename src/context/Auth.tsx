import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  User,
} from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { firebase, isFirebaseConfigured } from '../lib/firebase';
import { googleSignIn, googleReauthenticate } from '../lib/google';
import { guessFromEmail, isStudentEmail, isVitEmail, normaliseEmail } from '../lib/vitEmail';

export type DietPref = 'any' | 'veg' | 'nonveg';

export interface Profile {
  name: string;
  regNo: string;
  hostel: string;
  phone: string;
  diet: DietPref;
  role: 'student' | 'staff';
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
  /** Mirrors user.emailVerified, refreshed when refreshUser() is called. */
  verified: boolean;
  profile: Profile | null;
  signInWithGoogle: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<boolean>;
  resetPassword: (email: string) => Promise<void>;
  saveProfile: (p: EditableProfile) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
};

const AuthContext = createContext<Ctx | null>(null);

class VitOnlyError extends Error {
  code = 'app/not-vit-email';
  constructor() {
    super('Please use your VIT email (@vitstudent.ac.in or @vit.ac.in).');
  }
}

export function usesGoogleOnly(user: User | null) {
  const providers = user?.providerData.map(p => p.providerId) ?? [];
  return providers.includes('google.com') && !providers.includes('password');
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [verified, setVerified] = useState(false);
  // Keyed by uid so a stale profile never shows after switching accounts.
  const [profileDoc, setProfileDoc] = useState<{ uid: string; data: Profile | null } | null>(null);
  const [initialising, setInitialising] = useState(isFirebaseConfigured);

  // Track the signed-in user.
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { auth } = firebase();
    return onAuthStateChanged(auth, async (u) => {
      // Belt and braces: never keep a non-VIT session around.
      if (u && !isVitEmail(u.email ?? '')) {
        await fbSignOut(auth);
        return;
      }
      setUser(u);
      setVerified(!!u?.emailVerified);
      setInitialising(false);
    });
  }, []);

  // Live profile document, only once the email is verified (rules require it).
  useEffect(() => {
    if (!user || !verified) return;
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
            role: isStudentEmail(email) ? 'student' : 'staff',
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
  }, [user, verified]);

  const profile = user && verified && profileDoc?.uid === user.uid ? profileDoc.data : null;

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isVitEmail(email)) throw new VitOnlyError();
    await signInWithEmailAndPassword(firebase().auth, normaliseEmail(email), password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const result = await googleSignIn(firebase().auth);
      // The auth observer also signs out non-VIT sessions restored from storage.
      if (result && !isVitEmail(result.user.email ?? '')) throw new VitOnlyError();
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      throw error;
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!isVitEmail(email)) throw new VitOnlyError();
    const cred = await createUserWithEmailAndPassword(firebase().auth, normaliseEmail(email), password);
    await sendEmailVerification(cred.user);
  }, []);

  const signOut = useCallback(async () => {
    await fbSignOut(firebase().auth);
  }, []);

  const resendVerification = useCallback(async () => {
    const u = firebase().auth.currentUser;
    if (u) await sendEmailVerification(u);
  }, []);

  const refreshUser = useCallback(async () => {
    const u = firebase().auth.currentUser;
    if (!u) return false;
    await reload(u);
    if (u.emailVerified) {
      // Get a fresh ID token so Firestore rules see email_verified = true.
      await u.getIdToken(true);
    }
    setVerified(u.emailVerified);
    return u.emailVerified;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!isVitEmail(email)) throw new VitOnlyError();
    await sendPasswordResetEmail(firebase().auth, normaliseEmail(email));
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
    async (password: string) => {
      const u = firebase().auth.currentUser;
      if (!u || !u.email) return;
      if (usesGoogleOnly(u)) {
        await googleReauthenticate(u);
      } else {
        await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password));
      }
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
        verified,
        profile,
        signIn,
        signInWithGoogle,
        signUp,
        signOut,
        resendVerification,
        refreshUser,
        resetPassword,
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
