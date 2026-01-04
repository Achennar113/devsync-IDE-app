import mongoose, { Document, Schema } from 'mongoose';

export interface IParticipant {
  user: mongoose.Types.ObjectId;
  joinedAt: Date;
  leftAt?: Date;
}

export interface ISession extends Document {
  sessionId: string;
  name: string;
  owner: mongoose.Types.ObjectId;
  participants: IParticipant[];
  language: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    sessionId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        joinedAt: { type: Date, default: Date.now },
        leftAt: { type: Date },
      },
    ],
    language: { type: String, default: 'javascript' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Session = mongoose.model<ISession>('Session', sessionSchema);