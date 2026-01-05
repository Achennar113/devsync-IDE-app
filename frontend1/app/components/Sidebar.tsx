import React from 'react';
import { ActiveUser } from '../types';

interface SidebarProps {
  isOpen: boolean;
  activeUsers: ActiveUser[];
  currentUserId?: string;
}

const COLORS = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500', 'bg-red-500'];

export default function Sidebar({ isOpen, activeUsers, currentUserId }: SidebarProps) {
  if (!isOpen) return null;

  const getInitials = (username: string) => {
    return username
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-gray-800 border-r border-gray-700 w-64 overflow-auto">
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-400 mb-3">Active Users</h3>
        <div className="space-y-2">
          {activeUsers.map((user, index) => (
            <div key={user.userId} className="flex items-center gap-2 p-2 bg-gray-700 rounded">
              <div className={`w-8 h-8 rounded-full ${COLORS[index % COLORS.length]} flex items-center justify-center text-sm font-semibold`}>
                {getInitials(user.username)}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">
                  {user.username}
                  {user.userId === currentUserId && ' (You)'}
                </div>
                <div className="text-xs text-gray-400">Online</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}