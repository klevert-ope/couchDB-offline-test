import { useEffect, useState } from 'react';
import type { SyncState } from '../types/SyncStatus';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import './SyncStatus.css';

interface SyncStatusProps {
  syncState: SyncState;
  onSyncClick?: () => void;
}

export function SyncStatus({ syncState, onSyncClick }: SyncStatusProps) {
  const { isOnline, wasOffline } = useNetworkStatus();
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    if (wasOffline && isOnline) {
      setShowReconnected(true);
      const timer = setTimeout(() => setShowReconnected(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [wasOffline, isOnline]);

  const getStatusColor = (): string => {
    if (!isOnline) return 'offline';
    switch (syncState.status) {
      case 'syncing':
        return 'syncing';
      case 'synced':
        return 'synced';
      case 'error':
        return 'error';
      default:
        return 'idle';
    }
  };

  const getStatusText = (): string => {
    if (!isOnline) return 'Offline';
    switch (syncState.status) {
      case 'syncing':
        return 'Syncing...';
      case 'synced':
        return 'Synced';
      case 'error':
        return 'Sync Error';
      default:
        return 'Idle';
    }
  };

  const formatLastSyncTime = (): string => {
    if (!syncState.lastSyncTime) return 'Never';
    const now = new Date();
    const diff = now.getTime() - syncState.lastSyncTime.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return syncState.lastSyncTime.toLocaleTimeString();
  };

  return (
    <div className="sync-status">
      <div className={`status-indicator ${getStatusColor()}`}>
        <span className="status-dot"></span>
        <span className="status-text">{getStatusText()}</span>
      </div>

      {isOnline && syncState.status === 'synced' && (
        <div className="sync-info">
          <span className="last-sync">Last sync: {formatLastSyncTime()}</span>
          {syncState.pendingChanges > 0 && (
            <span className="pending-changes">
              {syncState.pendingChanges} pending
            </span>
          )}
        </div>
      )}

      {syncState.error && (
        <div className="sync-error">
          <span>{syncState.error}</span>
          {onSyncClick && (
            <button onClick={onSyncClick} className="retry-button">
              Retry
            </button>
          )}
        </div>
      )}

      {showReconnected && (
        <div className="reconnected-banner">
          Connection restored! Syncing...
        </div>
      )}
    </div>
  );
}
