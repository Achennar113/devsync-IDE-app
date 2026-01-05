export interface User {
  id: string;
  email: string;
  username: string;
}

export interface Workspace {
  _id: string;
  name: string;
  code: string;
  language: string;
  owner: User;
  collaborators: User[];
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  _id: string;
  workspaceId: string;
  title: string;
  content: string;
  author: User;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveUser {
  userId: string;
  username: string;
  color?: string;
}

export interface CursorPosition {
  userId: string;
  username: string;
  position: { line: number; column: number };
}