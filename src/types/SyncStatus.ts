export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

export interface SyncState {
  status: SyncStatus;
  lastSyncTime: Date | null;
  error: string | null;
  pendingChanges: number;
}

export interface SyncEvent {
  type: 'change' | 'complete' | 'error' | 'paused' | 'active';
  direction?: 'push' | 'pull';
  change?: {
    docs_read: number;
    docs_written: number;
    doc_write_failures: number;
    errors: unknown[];
  };
  error?: Error;
}
