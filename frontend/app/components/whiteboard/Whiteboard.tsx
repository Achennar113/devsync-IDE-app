'use client';

import { useRef, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { useWhiteboardStore } from '@/app/store/whiteboardStore';
import { useWhiteboard } from '@/app/hooks/useWhiteboard';
import { useAuthStore } from '@/app/store/authStore';
import { DrawingTool } from '@/app/types/whiteboard.types';
import { Pen, Square, Circle, Type, Eraser, Trash2, Undo } from 'lucide-react';

interface WhiteboardProps {
  sessionId: string;
  socket: Socket | null;
}

export default function Whiteboard({ sessionId, socket }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { user } = useAuthStore();
  const {
    drawings,
    currentTool,
    currentColor,
    strokeWidth,
    isDrawing,
    setCurrentTool,
    setCurrentColor,
    setStrokeWidth,
    setIsDrawing,
    addDrawing,
  } = useWhiteboardStore();

  const { emitDraw, emitClear, emitUndo } = useWhiteboard({ socket, sessionId });
  const [isLocalDrawing, setIsLocalDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPath, setCurrentPath] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    redrawCanvas();
  }, [drawings]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawings.forEach((drawing) => {
      ctx.strokeStyle = drawing.color;
      ctx.lineWidth = drawing.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (drawing.type === 'path' && drawing.points) {
        ctx.beginPath();
        drawing.points.forEach((point, i) => {
          if (i === 0) {
            ctx.moveTo(point.x, point.y);
          } else {
            ctx.lineTo(point.x, point.y);
          }
        });
        ctx.stroke();
      } else if (drawing.type === 'rect' && drawing.x && drawing.y && drawing.width && drawing.height) {
        ctx.strokeRect(drawing.x, drawing.y, drawing.width, drawing.height);
      } else if (drawing.type === 'circle' && drawing.x && drawing.y && drawing.radius) {
        ctx.beginPath();
        ctx.arc(drawing.x, drawing.y, drawing.radius, 0, 2 * Math.PI);
        ctx.stroke();
      }
    });
  };

  const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getMousePos(e);
    setIsLocalDrawing(true);
    setStartPos(pos);
    setCurrentPath([pos]);
    setIsDrawing(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isLocalDrawing) return;

    const pos = getMousePos(e);

    if (currentTool === 'pen') {
      setCurrentPath((prev) => [...prev, pos]);
      
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      ctx.strokeStyle = currentColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      const lastPoint = currentPath[currentPath.length - 1];
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isLocalDrawing) return;

    const pos = getMousePos(e);
    setIsLocalDrawing(false);
    setIsDrawing(false);

    const drawing: any = {
      id: `${Date.now()}-${user?._id}`,
      userId: user?._id || '',
      userName: user?.name || 'Anonymous',
      color: currentColor,
      strokeWidth,
      timestamp: Date.now(),
    };

    if (currentTool === 'pen') {
      drawing.type = 'path';
      drawing.points = currentPath;
    } else if (currentTool === 'rect') {
      drawing.type = 'rect';
      drawing.x = startPos.x;
      drawing.y = startPos.y;
      drawing.width = pos.x - startPos.x;
      drawing.height = pos.y - startPos.y;
    } else if (currentTool === 'circle') {
      drawing.type = 'circle';
      drawing.x = startPos.x;
      drawing.y = startPos.y;
      drawing.radius = Math.sqrt(
        Math.pow(pos.x - startPos.x, 2) + Math.pow(pos.y - startPos.y, 2)
      );
    }

    addDrawing(drawing);
    emitDraw(drawing);
    setCurrentPath([]);
  };

  return (
    <div className="h-full flex flex-col glass rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-3 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ToolButton
            icon={<Pen className="w-4 h-4" />}
            active={currentTool === 'pen'}
            onClick={() => setCurrentTool('pen')}
          />
          <ToolButton
            icon={<Square className="w-4 h-4" />}
            active={currentTool === 'rect'}
            onClick={() => setCurrentTool('rect')}
          />
          <ToolButton
            icon={<Circle className="w-4 h-4" />}
            active={currentTool === 'circle'}
            onClick={() => setCurrentTool('circle')}
          />
          <ToolButton
            icon={<Type className="w-4 h-4" />}
            active={currentTool === 'text'}
            onClick={() => setCurrentTool('text')}
          />
          <ToolButton
            icon={<Eraser className="w-4 h-4" />}
            active={currentTool === 'eraser'}
            onClick={() => setCurrentTool('eraser')}
          />

          <div className="w-px h-6 bg-slate-700 mx-2" />

          <input
            type="color"
            value={currentColor}
            onChange={(e) => setCurrentColor(e.target.value)}
            className="w-8 h-8 rounded cursor-pointer"
          />

          <select
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="px-2 py-1 bg-slate-800 rounded text-sm"
          >
            <option value="1">Thin</option>
            <option value="2">Medium</option>
            <option value="4">Thick</option>
            <option value="8">Very Thick</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={emitUndo}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={emitClear}
            className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 p-4 bg-white">
        <canvas
          ref={canvasRef}
          width={1200}
          height={800}
          className="whiteboard-canvas w-full h-full"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
}

function ToolButton({ icon, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-lg transition-colors ${
        active ? 'bg-blue-500 text-white' : 'hover:bg-slate-700'
      }`}
    >
      {icon}
    </button>
  );
}