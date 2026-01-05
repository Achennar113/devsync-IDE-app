'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Pencil, Square, Circle, Eraser, Download } from 'lucide-react';
import { socketService } from '../lib/socket';

interface WhiteboardProps {
  workspaceId: string;
}

type Tool = 'pen' | 'rectangle' | 'circle' | 'eraser';

export default function Whiteboard({ workspaceId }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#3b82f6');
  const [lineWidth, setLineWidth] = useState(2);

  useEffect(() => {
    const socket = socketService.getSocket();
    if (!socket) return;

    socket.on('whiteboard-update', ({ drawData }: any) => {
      drawRemote(drawData);
    });

    return () => {
      socket.off('whiteboard-update');
    };
  }, []);

  const drawRemote = (drawData: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = drawData.color;
    ctx.lineWidth = drawData.lineWidth;
    ctx.lineCap = 'round';

    if (drawData.tool === 'pen') {
      ctx.beginPath();
      ctx.moveTo(drawData.startX, drawData.startY);
      ctx.lineTo(drawData.endX, drawData.endY);
      ctx.stroke();
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = currentTool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = currentTool === 'eraser' ? 20 : lineWidth;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineTo(x, y);
    ctx.stroke();

    // Emit to socket
    socketService.emit('whiteboard-draw', {
      workspaceId,
      drawData: {
        tool: currentTool,
        color: currentTool === 'eraser' ? '#ffffff' : color,
        lineWidth: currentTool === 'eraser' ? 20 : lineWidth,
        startX: x,
        startY: y,
        endX: x,
        endY: y,
      },
    });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'whiteboard.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="h-full bg-white relative">
      <div className="absolute top-4 left-4 flex gap-2 bg-gray-900 p-2 rounded-lg z-10">
        <button
          onClick={() => setCurrentTool('pen')}
          className={`w-10 h-10 rounded hover:bg-gray-700 flex items-center justify-center transition ${
            currentTool === 'pen' ? 'bg-blue-600' : 'bg-gray-800'
          }`}
        >
          <Pencil className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={() => setCurrentTool('rectangle')}
          className={`w-10 h-10 rounded hover:bg-gray-700 flex items-center justify-center transition ${
            currentTool === 'rectangle' ? 'bg-blue-600' : 'bg-gray-800'
          }`}
        >
          <Square className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={() => setCurrentTool('circle')}
          className={`w-10 h-10 rounded hover:bg-gray-700 flex items-center justify-center transition ${
            currentTool === 'circle' ? 'bg-blue-600' : 'bg-gray-800'
          }`}
        >
          <Circle className="w-5 h-5 text-white" />
        </button>
        <button
          onClick={() => setCurrentTool('eraser')}
          className={`w-10 h-10 rounded hover:bg-gray-700 flex items-center justify-center transition ${
            currentTool === 'eraser' ? 'bg-blue-600' : 'bg-gray-800'
          }`}
        >
          <Eraser className="w-5 h-5 text-white" />
        </button>
        <div className="w-px bg-gray-700 mx-1"></div>
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-10 h-10 rounded cursor-pointer"
        />
        <button
          onClick={clearCanvas}
          className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded flex items-center justify-center transition text-white"
        >
          🗑️
        </button>
        <button
          onClick={downloadCanvas}
          className="w-10 h-10 bg-green-600 hover:bg-green-700 rounded flex items-center justify-center transition"
        >
          <Download className="w-5 h-5 text-white" />
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={1920}
        height={1080}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        className="w-full h-full cursor-crosshair"
      />
    </div>
  );
}