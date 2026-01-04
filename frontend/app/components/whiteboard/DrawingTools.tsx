'use client';

import { Pen, Square, Circle, Type, Eraser, Hand } from 'lucide-react';
import { DrawingTool } from '@/app/types/whiteboard.types';

interface DrawingToolsProps {
  currentTool: DrawingTool;
  onToolChange: (tool: DrawingTool) => void;
}

const tools: { id: DrawingTool; icon: any; label: string }[] = [
  { id: 'pen', icon: Pen, label: 'Pen' },
  { id: 'rect', icon: Square, label: 'Rectangle' },
  { id: 'circle', icon: Circle, label: 'Circle' },
  { id: 'text', icon: Type, label: 'Text' },
  { id: 'eraser', icon: Eraser, label: 'Eraser' },
  { id: 'select', icon: Hand, label: 'Select' },
];

export default function DrawingTools({ currentTool, onToolChange }: DrawingToolsProps) {
  return (
    <div className="flex gap-2">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolChange(tool.id)}
          className={`p-3 rounded-lg transition-all ${
            currentTool === tool.id
              ? 'bg-blue-500 text-white'
              : 'bg-slate-800 hover:bg-slate-700'
          }`}
          title={tool.label}
        >
          <tool.icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
}