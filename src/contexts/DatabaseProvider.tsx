import {type ReactNode, useEffect, useState } from 'react';
import { DatabaseContext } from './DatabaseContext';
import { DatabaseService } from '../services/database.service';
import { UserService } from '../services/user.service';
import type { SyncState } from '../types/SyncStatus';

interface Props {
    children: ReactNode;
}

export function DatabaseProvider({ children }: Props) {
    const [databaseService, setDatabaseService] =
        useState<DatabaseService | null>(null);

    const [userService, setUserService] =
        useState<UserService | null>(null);

    const [syncState, setSyncState] = useState<SyncState>({
        status: 'idle',
        lastSyncTime: null,
        error: null,
        pendingChanges: 0,
    });

    const [isOnline, setIsOnline] = useState<boolean>(() => {
        if (typeof navigator === 'undefined') return false;
        return navigator.onLine;
    });

    useEffect(() => {
        const couchDbUrl =
            import.meta.env.VITE_COUCHDB_URL;

        // External system creation
        const dbService = new DatabaseService({
            localDbName: 'users_local',
            remoteDbUrl: couchDbUrl,
            syncOptions: { live: true, retry: true },
        });

        const userSvc = new UserService(dbService.getLocalDb());

        setDatabaseService(dbService);
        setUserService(userSvc);

        // External subscription
        const unsubscribe = dbService
            .getSyncManager()
            ?.subscribe(setSyncState);

        const handleOnline = () => {
            setIsOnline(true);
            dbService.startSync();
        };

        const handleOffline = () => {
            setIsOnline(false);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        if (navigator.onLine) {
            dbService.startSync();
        }

        return () => {
            unsubscribe?.();
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            dbService.destroy();
        };
    }, []);

    return (
        <DatabaseContext.Provider
            value={{
                databaseService,
                userService,
                syncState,
                isOnline,
            }}
        >
            {children}
        </DatabaseContext.Provider>
    );
}
