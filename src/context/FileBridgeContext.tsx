import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  fileBridgeApi,
  FileBridgeState,
  Workspace,
} from '../services/fileBridgeApi';

interface FileBridgeContextValue {
  state: FileBridgeState;
  activeWorkspace: Workspace;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  isAuthenticated: boolean;
  signIn: (email: string, name?: string) => void;
  signOut: () => void;
  api: typeof fileBridgeApi;
}

const FileBridgeContext = createContext<FileBridgeContextValue | null>(null);

export function FileBridgeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FileBridgeState>(() =>
    fileBridgeApi.getSnapshot()
  );
  const [globalSearch, setGlobalSearch] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  useEffect(() => {
    return fileBridgeApi.subscribe(() => {
      setState({ ...fileBridgeApi.getSnapshot() });
    });
  }, []);

  const activeWorkspace = useMemo(
    () =>
      state.workspaces.find((w) => w.id === state.activeWorkspaceId) ??
      state.workspaces[0],
    [state.workspaces, state.activeWorkspaceId]
  );

  const signIn = (_email: string, _name?: string) => {
    setIsAuthenticated(true);
  };

  const signOut = () => {
    setIsAuthenticated(false);
  };

  return (
    <FileBridgeContext.Provider
      value={{
        state,
        activeWorkspace,
        globalSearch,
        setGlobalSearch,
        isAuthenticated,
        signIn,
        signOut,
        api: fileBridgeApi,
      }}
    >
      {children}
    </FileBridgeContext.Provider>
  );
}

export function useFileBridge() {
  const ctx = useContext(FileBridgeContext);
  if (!ctx) {
    throw new Error('useFileBridge must be used inside FileBridgeProvider');
  }
  return ctx;
}
