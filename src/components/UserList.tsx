import { useState, useEffect } from 'react';
import type { User } from '../types/User';
import { UserService } from '../services/user.service';
import { UserCard } from './UserCard';
import { UserForm } from './UserForm';
import './UserList.css';

interface UserListProps {
  userService: UserService;
}

export function UserList({ userService }: UserListProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadUsers();
    subscribeToChanges();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const allUsers = await userService.getAllUsers();
      setUsers(allUsers);
    } catch (err) {
      const error = err as Error;
      setError(`Failed to load users: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToChanges = () => {
    const changes = userService.subscribeToChanges((change) => {
      if (change.deleted) {
        setUsers((prev) => prev.filter((u) => u._id !== change.id));
      } else if (change.doc) {
        setUsers((prev) => {
          const existingIndex = prev.findIndex((u) => u._id === change.doc?._id);
          if (existingIndex >= 0) {
            const updated = [...prev];
            updated[existingIndex] = change.doc;
            return updated;
          }
          return [...prev, change.doc];
        });
      }
    });

    return () => {
      changes.cancel();
    };
  };

  const handleCreate = async (data: { username: string; email: string }) => {
    try {
      setSubmitting(true);
      setError(null);
      await userService.createUser(data);
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      const error = err as Error;
      setError(`Failed to create user: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data: {
    username?: string;
    email?: string;
  }) => {
    if (!editingUser?._id) return;

    try {
      setSubmitting(true);
      setError(null);
      await userService.updateUser(editingUser._id, data);
      setEditingUser(null);
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      const error = err as Error;
      setError(`Failed to update user: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      setDeletingId(id);
      setError(null);
      await userService.deleteUser(id);
      await loadUsers();
    } catch (err) {
      const error = err as Error;
      setError(`Failed to delete user: ${error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleCancel = () => {
    setEditingUser(null);
    setShowForm(false);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      await loadUsers();
      return;
    }

    try {
      setLoading(true);
      const results = await userService.searchUsers(query);
      setUsers(results);
    } catch (err) {
      const error = err as Error;
      setError(`Search failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      user.username.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  return (
    <div className="user-list">
      <div className="user-list-header">
        <h1 className="user-list-title">User Management</h1>
        <button
          onClick={() => {
            setEditingUser(null);
            setShowForm(!showForm);
          }}
          className="add-button"
          disabled={submitting}
        >
          {showForm ? 'Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <UserForm
          user={editingUser}
          onSubmit={editingUser ? handleUpdate : handleCreate}
          onCancel={handleCancel}
          isSubmitting={submitting}
        />
      )}

      <div className="search-container">
        <input
          type="text"
          placeholder="Search users by username or email..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="close-error">
            ×
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-state">Loading users...</div>
      ) : filteredUsers.length === 0 ? (
        <div className="empty-state">
          {searchQuery
            ? 'No users found matching your search.'
            : 'No users yet. Add your first user!'}
        </div>
      ) : (
        <div className="users-grid">
          {filteredUsers.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isDeleting={deletingId === user._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
