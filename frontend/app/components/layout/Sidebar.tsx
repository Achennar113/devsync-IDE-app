'use client';

import { useState } from 'react';
import { Code2, PenTool, MessageSquare, Users, Settings, X } from 'lucide-react';

interface SidebarProps {
  activeView: 'code' | 'whiteboard' | 'chat';
  onViewChange: (view: 'code' | 'whiteboard' | 'chat') => void;
}

export default function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const menuItems = [
    { id: 'code', icon: Code2, label: 'Code Editor' },
    { id: 'whiteboard', icon: PenTool, label: 'Whiteboard' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
  ] as const;

  return (
    <div
      className={`glass border-r border-slate-700 transition-all duration-300 ${
        isExpanded ? 'w-64' : 'w-16'
      }`}
    >
      <div className="p-4 flex flex-col h-full">
        {/* Toggle button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mb-6 p-2 hover:bg-slate-700 rounded-lg transition-colors ml-auto"
        >
          {isExpanded ? <X className="w-5 h-5" /> : <Settings className="w-5 h-5" />}
        </button>

        {/* Menu items */}
        <div className="space-y-2 flex-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeView === item.id
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                  : 'hover:bg-slate-700'
              }`}
            >
              <item.icon className="w-5 h-5 flex shrink-0" />
              {isExpanded && (
                <span className="font-medium">{item.label}</span>
              )}
            </button>
          ))}
        </div>

        {/* Active users */}
        {isExpanded && (
          <div className="mt-auto pt-4 border-t border-slate-700">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Users className="w-4 h-4" />
              <span>3 users online</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}