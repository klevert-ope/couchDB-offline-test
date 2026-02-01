import { DatabaseProvider } from './contexts/DatabaseProvider';
import { useDatabase } from './hooks/useDatabase';
import { UserList } from './components/UserList';
import { SyncStatus } from './components/SyncStatus';
import './App.css';

function AppContent() {
  const { userService, syncState, databaseService } = useDatabase();

  const handleRetrySync = async () => {
    if (databaseService) {
      try {
        await databaseService.syncOnce();
      } catch (error) {
        console.error('Sync retry failed:', error);
      }
    }
  };

  if (!userService) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
        <p>Initializing database...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">CouchDB Offline Sync Demo</h1>
        <SyncStatus syncState={syncState} onSyncClick={handleRetrySync} />
      </header>
      <main className="app-main">
        <UserList userService={userService} />
      </main>
    </div>
  );
}

function App() {
  return (
    <DatabaseProvider>
      <AppContent />
    </DatabaseProvider>
  );
}

export default App;
