'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

const PRESET_COLORS = [
  '#000000', '#FFFFFF', '#EF4444', '#F59E0B', '#10B981',
  '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
];

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [customColor, setCustomColor] = useState(value);

  const handleColorSelect = (color: string) => {
    onChange(color);
    setCustomColor(color);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowPicker(!showPicker)}
        className="w-10 h-10 rounded-lg border-2 border-slate-600 cursor-pointer hover:scale-110 transition-transform"
        style={{ backgroundColor: value }}
      />

      {showPicker && (
        <div className="absolute top-12 left-0 glass p-4 rounded-xl border border-slate-700 z-50 shadow-xl">
          {/* Preset Colors */}
          <div className="grid grid-cols-5 gap-2 mb-3">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                onClick={() => handleColorSelect(color)}
                className="w-8 h-8 rounded-lg border-2 border-slate-600 cursor-pointer hover:scale-110 transition-transform relative"
                style={{ backgroundColor: color }}
              >
                {value === color && (
                  <Check className="w-4 h-4 absolute inset-0 m-auto text-white drop-shadow-lg" />
                )}
              </button>
            ))}
          </div>

          {/* Custom Color */}
          <div className="pt-3 border-t border-slate-700">
            <label className="block text-xs text-gray-400 mb-2">
              Custom Color
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={customColor}
                onChange={(e) => setCustomColor(e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer"
              />
              <button
                onClick={() => handleColorSelect(customColor)}
                className="flex-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
