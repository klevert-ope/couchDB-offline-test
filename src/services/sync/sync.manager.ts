import PouchDB from 'pouchdb';
import type { SyncState, SyncStatus, SyncEvent } from '../../types/SyncStatus';

export class SyncManager {
  private syncHandler: PouchDB.Replication.Sync<Record<string, unknown>> | null = null;
  private syncState: SyncState = {
    status: 'idle',
    lastSyncTime: null,
    error: null,
    pendingChanges: 0,
  };
  private listeners: Set<(state: SyncState) => void> = new Set();
  private syncOptions: PouchDB.Replication.SyncOptions;

  constructor(
    private localDb: PouchDB.Database,
    private remoteDb: PouchDB.Database | string,
    syncOptions?: PouchDB.Replication.SyncOptions
  ) {
    this.syncOptions = {
      live: true,
      retry: true,
      back_off_function: (delay: number) => {
        if (delay === 0) {
          return 1000;
        }
        return Math.min(delay * 3, 30000);
      },
      ...syncOptions,
    };
  }

  /**
   * Start bidirectional sync between local and remote databases
   */
  startSync(): void {
    if (this.syncHandler) {
      console.warn('Sync already started');
      return;
    }

    this.updateSyncState({ status: 'syncing' });

    try {
      this.syncHandler = this.localDb
        .sync(this.remoteDb, this.syncOptions)
        .on('change', (info) => {
          this.handleSyncEvent({ type: 'change', change: info });
        })
        .on('complete', (info) => {
          this.handleSyncEvent({ type: 'complete', change: info });
          this.updateSyncState({
            status: 'synced',
            lastSyncTime: new Date(),
            error: null,
          });
        })
        .on('error', (err) => {
          this.handleSyncEvent({ type: 'error', error: err });
          this.updateSyncState({
            status: 'error',
            error: err.message || 'Sync error occurred',
          });
        })
        .on('paused', () => {
          this.handleSyncEvent({ type: 'paused' });
          this.updateSyncState({ status: 'offline' });
        })
        .on('active', () => {
          this.handleSyncEvent({ type: 'active' });
          this.updateSyncState({ status: 'syncing' });
        });
    } catch (error) {
      const err = error as Error;
      this.updateSyncState({
        status: 'error',
        error: err.message || 'Failed to start sync',
      });
    }
  }

  /**
   * Stop the sync process
   */
  stopSync(): void {
    if (this.syncHandler) {
      this.syncHandler.cancel();
      this.syncHandler = null;
      this.updateSyncState({ status: 'idle' });
    }
  }

  /**
   * Handle sync events
   */
  private handleSyncEvent(event: SyncEvent): void {
    if (event.type === 'change' && event.change) {
      const pendingChanges =
        (event.change.docs_written || 0) - (event.change.docs_read || 0);
      this.updateSyncState({
        pendingChanges: Math.max(0, this.syncState.pendingChanges + pendingChanges),
      });
    }
  }

  /**
   * Update sync state and notify listeners
   */
  private updateSyncState(updates: Partial<SyncState>): void {
    this.syncState = { ...this.syncState, ...updates };
    this.notifyListeners();
  }

  /**
   * Get current sync state
   */
  getSyncState(): SyncState {
    return { ...this.syncState };
  }

  /**
   * Subscribe to sync state changes
   */
  subscribe(listener: (state: SyncState) => void): () => void {
    this.listeners.add(listener);
    // Immediately call with current state
    listener(this.getSyncState());
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners of state changes
   */
  private notifyListeners(): void {
    const state = this.getSyncState();
    this.listeners.forEach((listener) => listener(state));
  }

  /**
   * Manually trigger a one-time sync
   */
  async syncOnce(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.updateSyncState({ status: 'syncing' });
      const oneTimeSync = this.localDb.sync(this.remoteDb, {
        live: false,
        retry: false,
      });

      oneTimeSync
        .on('complete', () => {
          this.updateSyncState({
            status: 'synced',
            lastSyncTime: new Date(),
            error: null,
          });
          resolve();
        })
        .on('error', (err) => {
          this.updateSyncState({
            status: 'error',
            error: err.message || 'Sync error occurred',
          });
          reject(err);
        });
    });
  }
}
