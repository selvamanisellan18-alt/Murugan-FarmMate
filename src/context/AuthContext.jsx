import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updateEmail,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, DEFAULT_FARM_ID, isFirebaseConfigured } from '../config/firebase';

const AuthContext = createContext(null);
const LOCAL_USERS_KEY = 'farmmate_registered_users_v1';
const LOCAL_SESSION_KEY = 'farmmate_active_session_v1';
const CACHED_FB_USER_KEY = 'farmmate_cached_fb_user_v1';
const SESSION_ACTIVE_KEY = 'farmmate_session_active_v1';

function isSessionActive() {
  try {
    return sessionStorage.getItem(SESSION_ACTIVE_KEY) === 'true';
  } catch {
    return false;
  }
}

function setSessionActive(active) {
  try {
    if (active) sessionStorage.setItem(SESSION_ACTIVE_KEY, 'true');
    else sessionStorage.removeItem(SESSION_ACTIVE_KEY);
  } catch {
    // ignore
  }
}

function readCachedFbUser(uid) {
  try {
    const raw = localStorage.getItem(CACHED_FB_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.uid === uid ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedFbUser(userObj) {
  try {
    if (userObj) localStorage.setItem(CACHED_FB_USER_KEY, JSON.stringify(userObj));
    else localStorage.removeItem(CACHED_FB_USER_KEY);
  } catch {
    // ignore storage errors
  }
}

async function hashPassword(password, salt) {
  const raw = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function mapAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is disabled in Firebase Console. Please enable Email/Password provider.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'This email is already registered. Please sign in instead.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Incorrect email or password. Please check your credentials or register first.';
  }
  if (code === 'auth/user-not-found') {
    return 'No account found with this email. Please click Register to create your account.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/user-disabled') {
    return 'This farm account has been deactivated. Contact your farm admin.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Check your internet connection.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isRegisteringRef = useRef(false);
  const isLoggingInRef = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      if (!isSessionActive()) {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const saved = localStorage.getItem(LOCAL_SESSION_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          const users = readLocalUsers();
          const valid = users.find((u) => u.uid === parsed.uid && u.active !== false);
          if (valid) {
            setUser({
              uid: valid.uid,
              name: valid.name,
              email: valid.email,
              photoURL: valid.photoURL || parsed.photoURL || '',
              phone: valid.phone || '',
              farmId: valid.farmId || DEFAULT_FARM_ID,
              active: true,
              isDemo: true,
            });
          } else {
            localStorage.removeItem(LOCAL_SESSION_KEY);
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        setUser(null);
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      // If user is currently running register() or login(), do not run background checks or signOut
      if (isRegisteringRef.current || isLoggingInRef.current) {
        return;
      }
      if (!fbUser) {
        writeCachedFbUser(null);
        setUser(null);
        setLoading(false);
        return;
      }

      // If user opened the link/app afresh without active session in this visit, force login screen
      if (!isSessionActive()) {
        writeCachedFbUser(null);
        await signOut(auth).catch(() => {});
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          if (isRegisteringRef.current) return;
          // Set provisional user from authenticated firebase session without signing out
          const provisional = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Farm Member',
            photoURL: fbUser.photoURL || '',
            phone: '',
            farmId: DEFAULT_FARM_ID,
            active: true,
            isDemo: false,
          };
          setUser(provisional);
          setLoading(false);
          return;
        }
        const data = snap.data();
        if (data.active === false) {
          writeCachedFbUser(null);
          await signOut(auth);
          setUser(null);
          setLoading(false);
          return;
        }
        const verified = {
          uid: fbUser.uid,
          email: fbUser.email || data.email || '',
          name: data.name || fbUser.displayName || fbUser.email?.split('@')[0] || 'Farm Member',
          photoURL: data.photoURL || fbUser.photoURL || '',
          phone: data.phone || '',
          farmId: data.farmId || DEFAULT_FARM_ID,
          active: true,
          isDemo: false,
        };
        writeCachedFbUser(verified);
        setUser(verified);
      } catch {
        // Offline or transient network error on browser refresh: keep cached verified user
        const cached = readCachedFbUser(fbUser.uid);
        if (cached) {
          setUser(cached);
        } else {
          setUser({
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Farm Member',
            photoURL: fbUser.photoURL || '',
            phone: '',
            farmId: DEFAULT_FARM_ID,
            active: true,
            isDemo: false,
          });
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function register({ name, email, phone = '', password }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();

    if (!cleanName) throw new Error('Full name is required.');
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Enter a valid email address.');
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    if (isFirebaseConfigured && auth && db) {
      isRegisteringRef.current = true;
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        const profile = {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          farmId: DEFAULT_FARM_ID,
          active: true,
          createdAt: serverTimestamp(),
        };
        await setDoc(doc(db, 'users', cred.user.uid), profile, { merge: true });
        // User must explicitly log in after registration
        setSessionActive(false);
        await signOut(auth);
        writeCachedFbUser(null);
        setUser(null);
        return { uid: cred.user.uid, name: cleanName, email: cleanEmail };
      } catch (err) {
        throw new Error(mapAuthError(err));
      } finally {
        isRegisteringRef.current = false;
      }
    }

    // Strict local credential registration (when Firebase keys aren't configured yet)
    const users = readLocalUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('This email is already registered. Please sign in instead.');
    }
    const uid = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const salt = Math.random().toString(36).slice(2, 12);
    const passwordHash = await hashPassword(password, salt);
    const newUserRecord = {
      uid,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      farmId: DEFAULT_FARM_ID,
      active: true,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    writeLocalUsers([...users, newUserRecord]);
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
    return { uid, name: cleanName, email: cleanEmail };
  }

  async function login(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Please enter both email and password.');
    }

    if (isFirebaseConfigured && auth && db) {
      isLoggingInRef.current = true;
      setSessionActive(true);
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const userRef = doc(db, 'users', cred.user.uid);
        let snap = null;
        try {
          snap = await getDoc(userRef);
        } catch (fetchErr) {
          console.warn('Could not read user profile from firestore:', fetchErr);
        }

        let data = snap && snap.exists() ? snap.data() : null;

        if (data && data.active === false) {
          setSessionActive(false);
          await signOut(auth);
          throw new Error('This account has been deactivated. Please contact farm administrator.');
        }

        if (!data) {
          data = {
            name: cred.user.displayName || cleanEmail.split('@')[0],
            email: cleanEmail,
            phone: '',
            farmId: DEFAULT_FARM_ID,
            active: true,
            createdAt: serverTimestamp(),
          };
          await setDoc(userRef, data, { merge: true }).catch(() => {});
        }

        const signedUser = {
          uid: cred.user.uid,
          email: cred.user.email || cleanEmail,
          name: data.name || cred.user.displayName || cleanEmail.split('@')[0],
          photoURL: data.photoURL || cred.user.photoURL || '',
          phone: data.phone || '',
          farmId: data.farmId || DEFAULT_FARM_ID,
          active: true,
          isDemo: false,
        };
        writeCachedFbUser(signedUser);
        setUser(signedUser);
        return signedUser;
      } catch (err) {
        setSessionActive(false);
        throw new Error(mapAuthError(err));
      } finally {
        isLoggingInRef.current = false;
      }
    }

    // Strict local credential check — only registered users can sign in
    const users = readLocalUsers();
    const record = users.find((u) => u.email === cleanEmail);
    if (!record) {
      throw new Error('Account not registered. Please create an account on the Register tab.');
    }
    if (record.active === false) {
      throw new Error('Your account is deactivated.');
    }
    const candidateHash = await hashPassword(password, record.salt);
    if (candidateHash !== record.passwordHash) {
      throw new Error('Incorrect password. Please check your credentials.');
    }

    const sessionUser = {
      uid: record.uid,
      name: record.name,
      email: record.email,
      photoURL: record.photoURL || '',
      phone: record.phone || '',
      farmId: record.farmId || DEFAULT_FARM_ID,
      active: true,
      isDemo: true,
    };
    setSessionActive(true);
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function updateUserProfile({ name, photoURL, phone }) {
    const cleanName = name !== undefined ? String(name).trim() : user?.name;
    const cleanPhone = phone !== undefined ? String(phone).trim() : (user?.phone || '');
    const newPhotoURL = photoURL !== undefined ? photoURL : (user?.photoURL || '');

    if (!cleanName) throw new Error('Full name is required.');

    if (isFirebaseConfigured && auth?.currentUser) {
      try {
        await updateProfile(auth.currentUser, {
          displayName: cleanName,
          photoURL: newPhotoURL || null,
        }).catch(() => {});

        if (db && user?.uid) {
          const userRef = doc(db, 'users', user.uid);
          await setDoc(
            userRef,
            {
              name: cleanName,
              photoURL: newPhotoURL || '',
              phone: cleanPhone,
            },
            { merge: true }
          );
        }

        const updated = {
          ...user,
          name: cleanName,
          photoURL: newPhotoURL,
          phone: cleanPhone,
        };
        writeCachedFbUser(updated);
        setUser(updated);
        return updated;
      } catch (err) {
        throw new Error(mapAuthError(err));
      }
    }

    // Local storage fallback mode
    const users = readLocalUsers();
    const updatedUsers = users.map((u) => {
      if (u.uid === user?.uid) {
        return {
          ...u,
          name: cleanName,
          photoURL: newPhotoURL,
          phone: cleanPhone,
        };
      }
      return u;
    });
    writeLocalUsers(updatedUsers);

    const updated = {
      ...user,
      name: cleanName,
      photoURL: newPhotoURL,
      phone: cleanPhone,
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updated));
    setUser(updated);
    return updated;
  }

  async function changePassword({ currentPassword, newPassword }) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters.');
    }

    if (isFirebaseConfigured && auth?.currentUser) {
      try {
        if (currentPassword && auth.currentUser.email) {
          const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
          await reauthenticateWithCredential(auth.currentUser, cred);
        }
        await updatePassword(auth.currentUser, newPassword);
        return true;
      } catch (err) {
        throw new Error(mapAuthError(err));
      }
    }

    // Local fallback
    const users = readLocalUsers();
    const record = users.find((u) => u.uid === user?.uid);
    if (!record) throw new Error('Account record not found.');
    if (currentPassword && record.salt) {
      const candidateHash = await hashPassword(currentPassword, record.salt);
      if (candidateHash !== record.passwordHash) {
        throw new Error('Current password is incorrect.');
      }
    }
    const newSalt = Math.random().toString(36).slice(2, 12);
    const newHash = await hashPassword(newPassword, newSalt);
    const updatedUsers = users.map((u) =>
      u.uid === user?.uid ? { ...u, salt: newSalt, passwordHash: newHash } : u
    );
    writeLocalUsers(updatedUsers);
    return true;
  }

  async function updateUserEmail({ newEmail, currentPassword }) {
    const cleanEmail = String(newEmail || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }

    if (isFirebaseConfigured && auth?.currentUser) {
      try {
        if (currentPassword && auth.currentUser.email) {
          const cred = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
          await reauthenticateWithCredential(auth.currentUser, cred);
        }
        await updateEmail(auth.currentUser, cleanEmail);
        if (db && user?.uid) {
          await setDoc(doc(db, 'users', user.uid), { email: cleanEmail }, { merge: true });
        }
        const updated = { ...user, email: cleanEmail };
        writeCachedFbUser(updated);
        setUser(updated);
        return updated;
      } catch (err) {
        throw new Error(mapAuthError(err));
      }
    }

    // Local mode
    const users = readLocalUsers();
    const exists = users.some((u) => u.email === cleanEmail && u.uid !== user?.uid);
    if (exists) throw new Error('This email is already in use by another account.');
    const updatedUsers = users.map((u) =>
      u.uid === user?.uid ? { ...u, email: cleanEmail } : u
    );
    writeLocalUsers(updatedUsers);
    const updated = { ...user, email: cleanEmail };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(updated));
    setUser(updated);
    return updated;
  }

  async function logout() {
    setSessionActive(false);
    localStorage.removeItem(LOCAL_SESSION_KEY);
    writeCachedFbUser(null);
    if (isFirebaseConfigured && auth) {
      await signOut(auth).catch(() => {});
    }
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseConfigured,
        login,
        register,
        logout,
        updateUserProfile,
        changePassword,
        updateUserEmail,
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
