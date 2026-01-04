export interface Participant {
  user: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  joinedAt: string;
  leftAt?: string;
}

export interface Session {
  _id: string;
  sessionId: string;
  name: string;
  owner: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  participants: Participant[];
  language: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveUser {
  userId: string;
  userName: string;
  userAvatar?: string;
  socketId: string;
}