import type { User } from '../types/User';
import './UserCard.css';

interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  isDeleting?: boolean;
}

export function UserCard({ user, onEdit, onDelete, isDeleting }: UserCardProps) {
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="user-card">
      <div className="user-card-content">
        <div className="user-info">
          <h3 className="user-username">{user.username}</h3>
          <p className="user-email">{user.email}</p>
          <div className="user-meta">
            <span className="user-date">
              Created: {formatDate(user.createdAt)}
            </span>
            {user.updatedAt !== user.createdAt && (
              <span className="user-date">
                Updated: {formatDate(user.updatedAt)}
              </span>
            )}
          </div>
        </div>
        <div className="user-actions">
          <button
            onClick={() => onEdit(user)}
            className="edit-button"
            disabled={isDeleting}
          >
            Edit
          </button>
          <button
            onClick={() => user._id && onDelete(user._id)}
            className="delete-button"
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
