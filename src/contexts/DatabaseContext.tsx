import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DatabaseService } from '../services/database.service';
import { UserService } from '../services/user.service';
import type { SyncState } from '../types/SyncStatus';

interface DatabaseContextValue {
  databaseService: DatabaseService | null;
  userService: UserService | null;
  syncState: SyncState;
  isOnline: boolean;
}

const DatabaseContext = createContext<DatabaseContextValue>({
  databaseService: null,
  userService: null,
  syncState: {
    status: 'idle',
    lastSyncTime: null,
    error: null,
    pendingChanges: 0,
  },
  isOnline: navigator.onLine,
});

interface DatabaseProviderProps {
  children: ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [databaseService, setDatabaseService] = useState<DatabaseService | null>(
    null
  );
  const [userService, setUserService] = useState<UserService | null>(null);
  const [syncState, setSyncState] = useState<SyncState>({
    status: 'idle',
    lastSyncTime: null,
    error: null,
    pendingChanges: 0,
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Initialize database service
    const couchDbUrl =
      import.meta.env.VITE_COUCHDB_URL ||
      'http://admin:password@localhost:5984/username_db';

    const dbService = new DatabaseService({
      localDbName: 'users_local',
      remoteDbUrl: couchDbUrl,
      syncOptions: {
        live: true,
        retry: true,
      },
    });

    const userSvc = new UserService(dbService.getLocalDb());

    setDatabaseService(dbService);
    setUserService(userSvc);

    // Set up sync state subscription
    const syncManager = dbService.getSyncManager();
    if (syncManager) {
      const unsubscribe = syncManager.subscribe((state) => {
        setSyncState(state);
      });

      // Start sync if online
      if (navigator.onLine) {
        dbService.startSync();
      }

      // Set up network listeners
      const handleOnline = () => {
        setIsOnline(true);
        dbService.startSync();
      };

      const handleOffline = () => {
        setIsOnline(false);
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        unsubscribe();
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        dbService.destroy();
      };
    }

    return () => {
      dbService.destroy();
    };
  }, []);

  return (
    <DatabaseContext.Provider
      value={{ databaseService, userService, syncState, isOnline }}
    >
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase must be used within DatabaseProvider');
  }
  return context;
}
