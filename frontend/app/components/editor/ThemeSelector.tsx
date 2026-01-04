'use client';

import { Moon, Sun } from 'lucide-react';

interface ThemeSelectorProps {
  theme: 'vs-dark' | 'vs-light';
  onChange: (theme: 'vs-dark' | 'vs-light') => void;
}

export default function ThemeSelector({ theme, onChange }: ThemeSelectorProps) {
  const toggleTheme = () => {
    onChange(theme === 'vs-dark' ? 'vs-light' : 'vs-dark');
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors"
      title={theme === 'vs-dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'vs-dark' ? (
        <Sun className="w-5 h-5 text-yellow-400" />
      ) : (
        <Moon className="w-5 h-5 text-blue-400" />
      )}
    </button>
  );
}