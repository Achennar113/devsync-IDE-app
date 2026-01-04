'use client';

import { Socket } from 'socket.io-client';
import { useEditorStore } from '@/app/store/editorStore';
import { useCodeSync } from '@/app/hooks/useCodeSync';
import { SUPPORTED_LANGUAGES } from '@/app/types/editor.types';
import { Play, Moon, Sun, ZoomIn, ZoomOut } from 'lucide-react';

interface EditorToolbarProps {
  sessionId: string;
  socket: Socket | null;
}

export default function EditorToolbar({ sessionId, socket }: EditorToolbarProps) {
  const { language, theme, fontSize, setTheme, setFontSize } = useEditorStore();
  const { emitLanguageChange } = useCodeSync({ socket, sessionId });

  const handleLanguageChange = (newLanguage: string) => {
    emitLanguageChange(newLanguage);
  };

  const handleRunCode = () => {
    if (socket) {
      socket.emit('execute-code', { sessionId, code: '', language });
    }
  };

  return (
    <div className="glass p-3 flex items-center justify-between border-b border-slate-700">
      <div className="flex items-center gap-3">
        <select
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="px-3 py-2 bg-slate-800 rounded-lg border border-slate-700 text-sm focus:outline-none focus:border-blue-500"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleRunCode}
          className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 rounded-lg text-sm font-medium transition-colors"
        >
          <Play className="w-4 h-4" />
          Run
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setFontSize(Math.max(10, fontSize - 1))}
          className="p-2 hover:bg-slate-700 rounded-lg"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-sm">{fontSize}px</span>
        <button
          onClick={() => setFontSize(Math.min(24, fontSize + 1))}
          className="p-2 hover:bg-slate-700 rounded-lg"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-slate-700 mx-2" />

        <button
          onClick={() => setTheme(theme === 'vs-dark' ? 'vs-light' : 'vs-dark')}
          className="p-2 hover:bg-slate-700 rounded-lg"
        >
          {theme === 'vs-dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}