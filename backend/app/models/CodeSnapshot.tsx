import mongoose, { Document, Schema } from 'mongoose';

export interface ICodeSnapshot extends Document {
  sessionId: string;
  code: string;
  language: string;
  author: mongoose.Types.ObjectId;
  createdAt: Date;
}

const codeSnapshotSchema = new Schema<ICodeSnapshot>(
  {
    sessionId: { type: String, required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

codeSnapshotSchema.index({ sessionId: 1, createdAt: -1 });

export const CodeSnapshot = mongoose.model<ICodeSnapshot>(
  'CodeSnapshot',
  codeSnapshotSchema
);