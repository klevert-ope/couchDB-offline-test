import { createContext } from 'react';
import type { DatabaseService } from '../services/database.service';
import type { UserService } from '../services/user.service';
import type { SyncState } from '../types/SyncStatus';

export interface DatabaseContextValue {
  databaseService: DatabaseService | null;
  userService: UserService | null;
  syncState: SyncState;
  isOnline: boolean;
}

export const DatabaseContext =
    createContext<DatabaseContextValue | undefined>(undefined);
