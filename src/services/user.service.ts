import PouchDB from 'pouchdb';
import type { User, CreateUserInput, UpdateUserInput } from '../types/User';

export class UserService {
  constructor(private db: PouchDB.Database) {
    // Create index for querying users
    this.initializeIndexes();
  }

  /**
   * Initialize database indexes for efficient querying
   */
  private async initializeIndexes(): Promise<void> {
    try {
      await this.db.createIndex({
        index: {
          fields: ['username', 'email'],
        },
      });
    } catch (error) {
      console.error('Failed to create index:', error);
    }
  }

  /**
   * Create a new user
   */
  async createUser(input: CreateUserInput): Promise<User> {
    try {
      const now = new Date().toISOString();
      const user: User = {
        username: input.username,
        email: input.email,
        createdAt: now,
        updatedAt: now,
      };

      const result = await this.db.post(user);
      return {
        ...user,
        _id: result.id,
        _rev: result.rev,
      };
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to create user: ${err.message}`);
    }
  }

  /**
   * Get all users
   */
  async getAllUsers(): Promise<User[]> {
    try {
      const result = await this.db.find({
        selector: {
          username: { $exists: true },
          email: { $exists: true },
        },
      });

      return result.docs as User[];
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to get users: ${err.message}`);
    }
  }

  /**
   * Get a user by ID
   */
  async getUserById(id: string): Promise<User | null> {
    try {
      const doc = await this.db.get<User>(id);
      return doc;
    } catch (error) {
      if ((error as { status: number }).status === 404) {
        return null;
      }
      const err = error as Error;
      throw new Error(`Failed to get user: ${err.message}`);
    }
  }

  /**
   * Update a user
   */
  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    try {
      const existingUser = await this.getUserById(id);
      if (!existingUser) {
        throw new Error('User not found');
      }

      const updatedUser: User = {
        ...existingUser,
        ...input,
        updatedAt: new Date().toISOString(),
      };

      const result = await this.db.put(updatedUser);
      return {
        ...updatedUser,
        _rev: result.rev,
      };
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to update user: ${err.message}`);
    }
  }

  /**
   * Delete a user
   */
  async deleteUser(id: string): Promise<void> {
    try {
      const user = await this.getUserById(id);
      if (!user) {
        throw new Error('User not found');
      }

      await this.db.remove(user);
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to delete user: ${err.message}`);
    }
  }

  /**
   * Search users by username or email
   */
  async searchUsers(query: string): Promise<User[]> {
    try {
      const result = await this.db.find({
        selector: {
          $or: [
            { username: { $regex: new RegExp(query, 'i') } },
            { email: { $regex: new RegExp(query, 'i') } },
          ],
        },
      });

      return result.docs as User[];
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to search users: ${err.message}`);
    }
  }

  /**
   * Subscribe to changes in users
   */
  subscribeToChanges(
    callback: (change: PouchDB.Core.ChangesResponseChange<User>) => void
  ): PouchDB.Core.Changes<User> {
    return this.db
      .changes({
        since: 'now',
        live: true,
        include_docs: true,
      })
      .on('change', callback);
  }
}
