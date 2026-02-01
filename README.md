# CouchDB/PouchDB Offline Sync Demo

A high-level implementation demonstrating offline-first data synchronization between PouchDB (local) and CouchDB (remote) using React and TypeScript.

## Features

- **Offline-First Architecture**: All operations work offline, automatically syncing when connection is restored
- **Bidirectional Sync**: Automatic two-way synchronization between local and remote databases
- **Real-time Updates**: UI updates automatically when data changes
- **Network Status Detection**: Visual indicators for online/offline status and sync progress
- **CRUD Operations**: Full Create, Read, Update, Delete functionality for user management
- **Conflict Resolution**: Last-write-wins strategy for handling sync conflicts
- **Modern UI**: Clean, responsive interface with visual feedback

## Tech Stack

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **PouchDB** - Local database (IndexedDB adapter)
- **CouchDB** - Remote database
- **PouchDB-Find** - Querying capabilities

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- CouchDB instance (local or remote)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure your CouchDB connection string in `.env`:
```env
VITE_COUCHDB_URL=http://admin:password@localhost:5984/username_db
```

Replace with your actual CouchDB credentials and database name.

3. Create the database in CouchDB (if it doesn't exist):
```bash
curl -X PUT http://admin:password@localhost:5984/username_db
```

## Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Project Structure

```
src/
├── types/              # TypeScript type definitions
│   ├── User.ts
│   ├── SyncStatus.ts
│   └── DatabaseConfig.ts
├── services/           # Business logic layer
│   ├── database.service.ts
│   ├── user.service.ts
│   └── sync/
│       └── sync.manager.ts
├── hooks/              # Custom React hooks
│   └── useNetworkStatus.ts
├── contexts/           # React contexts
│   └── DatabaseContext.tsx
├── components/         # React components
│   ├── UserList.tsx
│   ├── UserForm.tsx
│   ├── UserCard.tsx
│   └── SyncStatus.tsx
├── App.tsx            # Main app component
└── main.tsx           # Entry point
```

## Usage

### Adding Users

1. Click the "+ Add User" button
2. Fill in the username and email fields
3. Click "Create"

Users are saved locally immediately and will sync to CouchDB when online.

### Editing Users

1. Click "Edit" on any user card
2. Modify the username or email
3. Click "Update"

### Deleting Users

1. Click "Delete" on any user card
2. Confirm the deletion

### Sync Status

The sync status indicator shows:
- **Syncing** (blue): Currently syncing with remote database
- **Synced** (green): Successfully synced
- **Offline** (gray): No network connection
- **Error** (red): Sync error occurred (click "Retry" to retry)

## How It Works

1. **Local Storage**: All operations are performed on the local PouchDB database (IndexedDB)
2. **Automatic Sync**: When online, changes automatically sync bidirectionally with CouchDB
3. **Offline Queue**: Changes made offline are queued and synced when connection is restored
4. **Real-time Updates**: The UI subscribes to database changes and updates automatically

## Testing Offline Functionality

1. Open the application in your browser
2. Add/edit/delete users while online
3. Open browser DevTools → Network tab → Set to "Offline"
4. Continue making changes - they'll work locally
5. Set network back to "Online" - changes will sync automatically

## Environment Variables

- `VITE_COUCHDB_URL`: Full CouchDB connection URL including credentials and database name

Example: `http://admin:password@localhost:5984/username_db`

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## License

MIT
