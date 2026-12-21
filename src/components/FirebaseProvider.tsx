import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { VALIDATION_LIMITS } from '../lib/validation';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  profileSynced: boolean;
  signIn: () => Promise<void>;
  logOut: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

async function syncUserProfile(currentUser: User): Promise<void> {
  const uid = currentUser.uid;
  if (!uid || !currentUser.emailVerified) {
    return;
  }

  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  const displayName = (currentUser.displayName || currentUser.email || 'Workspace User')
    .trim()
    .slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX_LENGTH);
  const email = (currentUser.email || `${uid}@users.local`)
    .trim()
    .slice(0, VALIDATION_LIMITS.EMAIL_MAX_LENGTH);
  const photoUrl = currentUser.photoURL
    ? currentUser.photoURL.slice(0, VALIDATION_LIMITS.PHOTO_URL_MAX_LENGTH)
    : null;

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!snap.exists()) {
    try {
      const createPayload: Record<string, unknown> = {
        uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) {
        createPayload.photoUrl = photoUrl;
      }
      await setDoc(userRef, createPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  } else {
    try {
      const updatePayload: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoUrl) {
        updatePayload.photoUrl = photoUrl;
      }
      await updateDoc(userRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileSynced, setProfileSynced] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setProfileSynced(false);

      if (nextUser) {
        void syncUserProfile(nextUser)
          .then(() => {
            setProfileSynced(true);
          })
          .catch((err: unknown) => {
            const msg = err instanceof Error ? err.message : String(err);
            setAuthError(msg);
          });
      }
    });

    return unsubscribe;
  }, []);

  const signIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign-in failed.';
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setProfileSynced(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign-out failed.';
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        authBusy,
        authError,
        profileSynced,
        signIn,
        logOut,
        clearAuthError,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider.');
  }
  return ctx;
}
