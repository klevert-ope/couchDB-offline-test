import PouchDB from 'pouchdb';
import PouchDBFind from 'pouchdb-find';
import PouchDBIdbAdapter from 'pouchdb-adapter-idb';
import type { DatabaseConfig } from '../types/DatabaseConfig';
import { SyncManager } from './sync/sync.manager';

// Register plugins
PouchDB.plugin(PouchDBFind);
PouchDB.plugin(PouchDBIdbAdapter);

export class DatabaseService {
  private localDb: PouchDB.Database;
  private remoteDb: PouchDB.Database | null = null;
  private syncManager: SyncManager | null = null;
  private isOnline: boolean = navigator.onLine;

  constructor(config: DatabaseConfig) {
    // Initialize local database with IndexedDB adapter
    this.localDb = new PouchDB(config.localDbName, {
      adapter: 'idb',
    });

    // Initialize remote database connection
    try {
      this.remoteDb = new PouchDB(config.remoteDbUrl);
    } catch (error) {
      console.error('Failed to initialize remote database:', error);
    }

    // Set up network status listeners
    this.setupNetworkListeners();

    // Initialize sync manager if remote DB is available
    if (this.remoteDb) {
      this.syncManager = new SyncManager(
        this.localDb,
        this.remoteDb,
        config.syncOptions
      );
    }
  }

  /**
   * Get the local database instance
   */
  getLocalDb(): PouchDB.Database {
    return this.localDb;
  }

  /**
   * Get the remote database instance
   */
  getRemoteDb(): PouchDB.Database | null {
    return this.remoteDb;
  }

  /**
   * Get the sync manager instance
   */
  getSyncManager(): SyncManager | null {
    return this.syncManager;
  }

  /**
   * Start syncing with remote database
   */
  startSync(): void {
    if (this.syncManager && this.isOnline) {
      this.syncManager.startSync();
    }
  }

  /**
   * Stop syncing
   */
  stopSync(): void {
    if (this.syncManager) {
      this.syncManager.stopSync();
    }
  }

  /**
   * Manually trigger a sync
   */
  async syncOnce(): Promise<void> {
    if (this.syncManager && this.isOnline) {
      return this.syncManager.syncOnce();
    }
    throw new Error('Cannot sync: offline or sync manager not available');
  }

  /**
   * Check if currently online
   */
  isCurrentlyOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Set up network status listeners
   */
  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      if (this.syncManager) {
        this.syncManager.startSync();
      }
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      if (this.syncManager) {
        this.syncManager.stopSync();
      }
    });
  }

  /**
   * Destroy database connections and cleanup
   */
  async destroy(): Promise<void> {
    this.stopSync();
    if (this.remoteDb) {
      await this.remoteDb.close();
    }
    await this.localDb.close();
  }

  /**
   * Get database info
   */
  async getInfo(): Promise<{
    local: PouchDB.Core.DatabaseInfo;
    remote: PouchDB.Core.DatabaseInfo | null;
  }> {
    const localInfo = await this.localDb.info();
    let remoteInfo: PouchDB.Core.DatabaseInfo | null = null;

    if (this.remoteDb && this.isOnline) {
      try {
        remoteInfo = await this.remoteDb.info();
      } catch (error) {
        console.error('Failed to get remote DB info:', error);
      }
    }

    return { local: localInfo, remote: remoteInfo };
  }
}
