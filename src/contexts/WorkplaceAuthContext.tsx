import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';

export type AccountType = 'personal' | 'enterprise';
export type PlanTier =
  | 'personal_free'
  | 'personal_pro'
  | 'enterprise_medium'
  | 'enterprise_large';

export interface AppUserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  photoUrl: string | null;
  jobTitle: string;
  isPlatformAdmin: boolean;
}

export interface WorkspaceSummary {
  organizationId: number;
  slug: string;
  name: string;
  accountType: AccountType;
  planTier: PlanTier;
  planLabel: string;
  industrySector: string;
  role: 'owner' | 'admin' | 'engineer' | 'operator' | 'viewer';
  workspacePersona: string;
  subscriptionStatus: string;
  limits: {
    monthlyMessageLimit: number;
    documentLimit: number;
    storageMbLimit: number;
    seatLimit: number;
  };
}

interface WorkplaceAuthContextValue {
  firebaseUser: FirebaseUser | null;
  user: AppUserProfile | null;
  workspaces: WorkspaceSummary[];
  activeWorkspace: WorkspaceSummary | null;
  authReady: boolean;
  syncing: boolean;
  authBusy: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  selectWorkspace: (organizationId: number) => void;
  createWorkspace: (input: {
    name: string;
    accountType: AccountType;
    industrySector: string;
    workspacePersona: string;
  }) => Promise<boolean>;
  updatePreferences: (input: {
    displayName?: string;
    jobTitle?: string;
    workspaceName?: string;
    industrySector?: string;
    workspacePersona?: string;
  }) => Promise<boolean>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

const WorkplaceAuthContext = createContext<WorkplaceAuthContextValue | null>(null);

function workspaceStorageKey(uid: string) {
  return `palapa_active_workspace_${uid}`;
}

export function WorkplaceAuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<AppUserProfile | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<number | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickWorkspaceId = useCallback((uid: string, list: WorkspaceSummary[]) => {
    if (list.length === 0) return null;
    try {
      const saved = Number(localStorage.getItem(workspaceStorageKey(uid)));
      if (Number.isInteger(saved) && list.some((w) => w.organizationId === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return list[0].organizationId;
  }, []);

  const refreshProfile = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspaceId(null);
      return;
    }

    setSyncing(true);
    setError(null);
    try {
      const res = await authFetch('/api/me');
      const payload = (await res.json()) as {
        user?: AppUserProfile;
        workspaces?: WorkspaceSummary[];
        error?: string;
      };
      if (!res.ok || !payload.user) {
        throw new Error(payload.error || 'Unable to load workspace account.');
      }
      const nextWorkspaces = payload.workspaces ?? [];
      setUser(payload.user);
      setWorkspaces(nextWorkspaces);
      setActiveWorkspaceId((prev) => {
        if (prev && nextWorkspaces.some((w) => w.organizationId === prev)) {
          return prev;
        }
        return pickWorkspaceId(current.uid, nextWorkspaces);
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to synchronize workspace session.';
      setError(msg);
    } finally {
      setSyncing(false);
    }
  }, [pickWorkspaceId]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setFirebaseUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void refreshProfile();
      } else {
        setUser(null);
        setWorkspaces([]);
        setActiveWorkspaceId(null);
      }
    });
    return unsubscribe;
  }, [refreshProfile]);

  const signIn = useCallback(async () => {
    setAuthBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or failed.';
      setError(msg);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setError(null);
    try {
      await logOut();
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspaceId(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-out failed.';
      setError(msg);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const selectWorkspace = useCallback(
    (organizationId: number) => {
      setActiveWorkspaceId(organizationId);
      if (firebaseUser) {
        try {
          localStorage.setItem(workspaceStorageKey(firebaseUser.uid), String(organizationId));
        } catch {
          // Ignore storage errors
        }
      }
    },
    [firebaseUser],
  );

  const createWorkspace = useCallback(
    async (input: {
      name: string;
      accountType: AccountType;
      industrySector: string;
      workspacePersona: string;
    }) => {
      setError(null);
      try {
        const res = await authFetch('/api/workspaces', {
          method: 'POST',
          body: JSON.stringify(input),
        });
        const payload = (await res.json()) as {
          createdOrganizationId?: number;
          workspaces?: WorkspaceSummary[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error || 'Could not create workspace.');
        }
        const nextList = payload.workspaces ?? [];
        setWorkspaces(nextList);
        if (payload.createdOrganizationId) {
          selectWorkspace(payload.createdOrganizationId);
        }
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not create workspace.');
        return false;
      }
    },
    [selectWorkspace],
  );

  const updatePreferences = useCallback(
    async (input: {
      displayName?: string;
      jobTitle?: string;
      workspaceName?: string;
      industrySector?: string;
      workspacePersona?: string;
    }) => {
      if (!activeWorkspaceId) return false;
      setError(null);
      try {
        const res = await authFetch(`/api/workspaces/${activeWorkspaceId}/preferences`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        });
        const payload = (await res.json()) as {
          user?: AppUserProfile;
          workspaces?: WorkspaceSummary[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(payload.error || 'Could not save settings.');
        }
        if (payload.user) setUser(payload.user);
        if (payload.workspaces) setWorkspaces(payload.workspaces);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not save settings.');
        return false;
      }
    },
    [activeWorkspaceId],
  );

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.organizationId === activeWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, activeWorkspaceId],
  );

  const clearError = useCallback(() => setError(null), []);

  return (
    <WorkplaceAuthContext.Provider
      value={{
        firebaseUser,
        user,
        workspaces,
        activeWorkspace,
        authReady,
        syncing,
        authBusy,
        error,
        signIn,
        signOutUser,
        selectWorkspace,
        createWorkspace,
        updatePreferences,
        refreshProfile,
        clearError,
      }}
    >
      {children}
    </WorkplaceAuthContext.Provider>
  );
}

export function useWorkplaceAuth(): WorkplaceAuthContextValue {
  const ctx = useContext(WorkplaceAuthContext);
  if (!ctx) {
    throw new Error('useWorkplaceAuth must be used inside WorkplaceAuthProvider.');
  }
  return ctx;
}
