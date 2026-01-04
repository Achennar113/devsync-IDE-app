'use client';

import { UserCursor as UserCursorType } from '@/app/types/editor.types';

interface UserCursorProps {
  cursor: UserCursorType;
}

export default function UserCursor({ cursor }: UserCursorProps) {
  return (
    <div
      className="absolute pointer-events-none z-50 transition-all duration-100"
      style={{
        left: `${cursor.cursor.column * 7.8}px`,
        top: `${cursor.cursor.line * 19}px`,
      }}
    >
      {/* Cursor line */}
      <div
        className="w-0.5 h-5 animate-pulse"
        style={{ backgroundColor: cursor.color }}
      />
      
      {/* User label */}
      <div
        className="absolute -top-6 left-0 px-2 py-1 rounded text-white text-xs font-medium whitespace-nowrap shadow-lg"
        style={{ backgroundColor: cursor.color }}
      >
        {cursor.userName}
      </div>
    </div>
  );
}