import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import type {
  PlatformStats,
  ProfilePreferenceRecord,
  SavedSchemeRecord,
  SchemeRecord,
  TrackingStatus,
  UserProfileRecord,
} from '../types/scheme';

export interface CategoryRecord {
  id: number;
  categoryName: string;
  slug: string;
  description: string;
}

export interface ActivityRecord {
  id: number;
  userId: number;
  action: string;
  schemeId: number | null;
  createdAt: string;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AppContextValue {
  schemes: SchemeRecord[];
  categories: CategoryRecord[];
  stats: PlatformStats | null;
  loadingPublic: boolean;
  publicError: string | null;
  refreshPublicData: () => Promise<void>;

  firebaseUser: FirebaseUser | null;
  dbUser: UserProfileRecord | null;
  savedSchemes: SavedSchemeRecord[];
  profilePreference: ProfilePreferenceRecord | null;
  recentActivity: ActivityRecord[];
  authLoading: boolean;
  authBusy: boolean;
  getToken: () => Promise<string | null>;

  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;

  saveScheme: (schemeId: number, trackingStatus?: TrackingStatus) => Promise<boolean>;
  removeSavedScheme: (schemeId: number) => Promise<void>;
  clearAllSavedSchemes: () => Promise<void>;
  updateSavedScheme: (
    schemeId: number,
    updates: {
      trackingStatus?: TrackingStatus;
      checklistState?: Record<string, boolean>;
    }
  ) => Promise<void>;

  saveProfilePreference: (pref: ProfilePreferenceRecord) => Promise<boolean>;
  deleteProfilePreference: () => Promise<void>;
  updateUserSettings: (updates: {
    displayName?: string;
    reminderEnabled?: boolean;
    reminderDaysBefore?: number;
  }) => Promise<void>;
  deleteAccount: () => Promise<void>;
  refreshUserData: () => Promise<void>;

  toast: ToastMessage | null;
  showToast: (type: 'success' | 'error' | 'info', text: string) => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [schemes, setSchemes] = useState<SchemeRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loadingPublic, setLoadingPublic] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [dbUser, setDbUser] = useState<UserProfileRecord | null>(null);
  const [savedSchemes, setSavedSchemes] = useState<SavedSchemeRecord[]>([]);
  const [profilePreference, setProfilePreference] =
    useState<ProfilePreferenceRecord | null>(null);
  const [recentActivity, setRecentActivity] = useState<ActivityRecord[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'error' | 'info', text: string) => {
      const id = Date.now();
      setToast({ id, type, text });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 5000);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    setPublicError(null);
    try {
      const [schemesRes, categoriesRes, statsRes] = await Promise.all([
        fetch('/api/schemes'),
        fetch('/api/categories'),
        fetch('/api/stats'),
      ]);

      if (!schemesRes.ok || !categoriesRes.ok || !statsRes.ok) {
        throw new Error('Failed to retrieve scheme records from database.');
      }

      const [schemesData, categoriesData, statsData] = await Promise.all([
        schemesRes.json(),
        categoriesRes.json(),
        statsRes.json(),
      ]);

      setSchemes(schemesData);
      setCategories(categoriesData);
      setStats(statsData);
    } catch (error: any) {
      setPublicError(error.message || 'Unable to connect to scheme database.');
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  const getToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return idToken;
    const fresh = await auth.currentUser.getIdToken();
    setIdToken(fresh);
    return fresh;
  }, [idToken]);

  const fetchMe = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to load account profile.');
      }
      const data = await res.json();
      setDbUser(data.user);
      setSavedSchemes(data.savedSchemes || []);
      setProfilePreference(data.profilePreference || null);
      setRecentActivity(data.recentActivity || []);
    } catch (error: any) {
      console.error('Failed to sync user dashboard:', error);
    }
  }, []);

  const refreshUserData = useCallback(async () => {
    const token = await getToken();
    if (token) {
      await fetchMe(token);
    }
  }, [getToken, fetchMe]);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const token = await user.getIdToken();
          setIdToken(token);
          await fetchMe(token);
        } catch (err) {
          console.error('Auth token error:', err);
        }
      } else {
        setIdToken(null);
        setDbUser(null);
        setSavedSchemes([]);
        setProfilePreference(null);
        setRecentActivity([]);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [fetchMe]);

  const loginWithGoogle = async () => {
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const token = await result.user.getIdToken();
      setIdToken(token);
      await fetchMe(token);
      showToast('success', `Signed in as ${result.user.email}`);
    } catch (error: any) {
      const msg =
        error?.code === 'auth/popup-closed-by-user'
          ? 'Sign-in popup was closed before completing.'
          : error?.message || 'Google sign-in failed.';
      showToast('error', msg);
      throw new Error(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setAuthBusy(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const token = await result.user.getIdToken();
      setIdToken(token);
      await fetchMe(token);
      showToast('success', 'Signed in successfully.');
    } catch (error: any) {
      const msg =
        error?.code === 'auth/operation-not-allowed'
          ? 'Email/Password sign-in is not enabled in Firebase Console yet. Please use Google Sign-In above.'
          : error?.message || 'Invalid email or password.';
      showToast('error', msg);
      throw new Error(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const registerWithEmail = async (
    email: string,
    password: string,
    displayName: string
  ) => {
    setAuthBusy(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName.trim()) {
        await updateProfile(result.user, { displayName: displayName.trim() });
      }
      const token = await result.user.getIdToken(true);
      setIdToken(token);
      await fetchMe(token);
      showToast('success', 'Account created successfully.');
    } catch (error: any) {
      const msg =
        error?.code === 'auth/operation-not-allowed'
          ? 'Email/Password registration is not enabled in Firebase Console yet. Please sign in with Google above.'
          : error?.message || 'Registration failed.';
      showToast('error', msg);
      throw new Error(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const resetPassword = async (email: string) => {
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, email);
      showToast('success', 'Password reset email sent. Check your inbox.');
    } catch (error: any) {
      const msg = error?.message || 'Unable to send password reset email.';
      showToast('error', msg);
      throw new Error(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setIdToken(null);
    setDbUser(null);
    setSavedSchemes([]);
    setProfilePreference(null);
    setRecentActivity([]);
    showToast('info', 'Signed out cleanly.');
  };

  const saveScheme = async (
    schemeId: number,
    trackingStatus: TrackingStatus = 'Interested'
  ): Promise<boolean> => {
    const token = await getToken();
    if (!token) {
      showToast('info', 'Please sign in to save schemes to your personal dashboard.');
      return false;
    }
    try {
      const res = await fetch('/api/saved-schemes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ schemeId, trackingStatus }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Could not save scheme.');
      }
      const updated = await res.json();
      setSavedSchemes(updated);
      showToast('success', 'Scheme saved to your dashboard.');
      return true;
    } catch (error: any) {
      showToast('error', error.message || 'Failed to save scheme.');
      return false;
    }
  };

  const removeSavedScheme = async (schemeId: number) => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch(`/api/saved-schemes/${schemeId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to remove saved scheme.');
      const updated = await res.json();
      setSavedSchemes(updated);
      showToast('info', 'Scheme removed from saved list.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to remove scheme.');
    }
  };

  const clearAllSavedSchemes = async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch('/api/saved-schemes', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to clear saved schemes.');
      setSavedSchemes([]);
      showToast('info', 'All saved schemes cleared.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to clear saved schemes.');
    }
  };

  const updateSavedScheme = async (
    schemeId: number,
    updates: {
      trackingStatus?: TrackingStatus;
      checklistState?: Record<string, boolean>;
    }
  ) => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch(`/api/saved-schemes/${schemeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update tracking status.');
      const updated = await res.json();
      setSavedSchemes(updated);
      showToast('success', 'Tracking status updated.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to update saved scheme.');
    }
  };

  const saveProfilePreference = async (
    pref: ProfilePreferenceRecord
  ): Promise<boolean> => {
    const token = await getToken();
    if (!token) {
      showToast('info', 'Sign in first if you want to opt in to saving profile preferences.');
      return false;
    }
    try {
      const res = await fetch('/api/me/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profilePreference: { ...pref, consentToSave: true } }),
      });
      if (!res.ok) throw new Error('Failed to save preferences.');
      const data = await res.json();
      setProfilePreference(data.profilePreference);
      showToast('success', 'Eligibility preferences saved with your consent.');
      return true;
    } catch (error: any) {
      showToast('error', error.message || 'Failed to save preferences.');
      return false;
    }
  };

  const deleteProfilePreference = async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch('/api/me/preferences', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete saved profile.');
      setProfilePreference(null);
      showToast('info', 'Saved eligibility profile deleted.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to delete saved profile.');
    }
  };

  const updateUserSettings = async (updates: {
    displayName?: string;
    reminderEnabled?: boolean;
    reminderDaysBefore?: number;
  }) => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch('/api/me/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Failed to update settings.');
      const data = await res.json();
      setDbUser(data.user);
      showToast('success', 'Account preferences updated.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to update account preferences.');
    }
  };

  const deleteAccount = async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await fetch('/api/me/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete account.');
      await signOut(auth);
      setIdToken(null);
      setDbUser(null);
      setSavedSchemes([]);
      setProfilePreference(null);
      setRecentActivity([]);
      showToast('info', 'Your account and all saved records have been permanently deleted.');
    } catch (error: any) {
      showToast('error', error.message || 'Failed to delete account.');
    }
  };

  return (
    <AppContext.Provider
      value={{
        schemes,
        categories,
        stats,
        loadingPublic,
        publicError,
        refreshPublicData,
        firebaseUser,
        dbUser,
        savedSchemes,
        profilePreference,
        recentActivity,
        authLoading,
        authBusy,
        getToken,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        logout,
        saveScheme,
        removeSavedScheme,
        clearAllSavedSchemes,
        updateSavedScheme,
        saveProfilePreference,
        deleteProfilePreference,
        updateUserSettings,
        deleteAccount,
        refreshUserData,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
