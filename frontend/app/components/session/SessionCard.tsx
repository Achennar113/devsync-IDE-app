'use client';

import { Session } from '@/app/types/session.types';
import { Users, Clock, Code2 } from 'lucide-react';
import { formatTimestamp } from '@/app/lib/utils';

interface SessionCardProps {
  session: Session;
  onClick: () => void;
}

export default function SessionCard({ session, onClick }: SessionCardProps) {
  const activeParticipants = session.participants.filter((p) => !p.leftAt).length;

  return (
    <div
      onClick={onClick}
      className="glass p-6 rounded-xl cursor-pointer hover:scale-105 transition-all hover:border-blue-500/50 border border-transparent group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold mb-1 group-hover:text-blue-400 transition-colors">
            {session.name}
          </h3>
          <p className="text-sm text-gray-400 font-mono">
            {session.sessionId}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            session.isActive
              ? 'bg-green-500/20 text-green-400'
              : 'bg-gray-500/20 text-gray-400'
          }`}
        >
          {session.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Language Badge */}
      <div className="mb-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm">
          <Code2 className="w-3.5 h-3.5" />
          {session.language}
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-400">
        <div className="flex items-center gap-1.5">
          <Users className="w-4 h-4" />
          <span>{activeParticipants} active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4" />
          <span>{formatTimestamp(session.updatedAt)}</span>
        </div>
      </div>

      {/* Owner */}
      <div className="mt-4 pt-4 border-t border-slate-700">
        <div className="flex items-center gap-2">
          {session.owner.avatar ? (
            <img
              src={session.owner.avatar}
              alt={session.owner.name}
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-semibold">
              {session.owner.name.charAt(0)}
            </div>
          )}
          <span className="text-sm text-gray-400">
            Created by <span className="text-gray-200">{session.owner.name}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
