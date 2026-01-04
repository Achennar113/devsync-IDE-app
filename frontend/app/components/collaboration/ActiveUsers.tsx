'use client';

import { useSessionStore } from '@/app/store/sessionStore';
import { Users } from 'lucide-react';

export default function ActiveUsers() {
  const { activeUsers } = useSessionStore();

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg">
      <Users className="w-4 h-4 text-gray-400" />
      <span className="text-sm font-medium">{activeUsers.length}</span>
      
      <div className="flex -space-x-2 ml-2">
        {activeUsers.slice(0, 3).map((user) => (
          <img
            key={user.userId}
            src={user.userAvatar || `https://ui-avatars.com/api/?name=${user.userName}`}
            alt={user.userName}
            className="w-6 h-6 rounded-full border-2 border-slate-900"
            title={user.userName}
          />
        ))}
        {activeUsers.length > 3 && (
          <div className="w-6 h-6 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-xs">
            +{activeUsers.length - 3}
          </div>
        )}
      </div>
    </div>
  );
}