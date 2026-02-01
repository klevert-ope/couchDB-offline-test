export interface User {
  _id?: string;
  _rev?: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  username: string;
  email: string;
}

export interface UpdateUserInput {
  username?: string;
  email?: string;
}
