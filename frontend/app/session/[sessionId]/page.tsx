'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/app/hooks/useAuth';
import { useSocket } from '@/app/hooks/useSocket';
import { useCodeSync } from '@/app/hooks/useCodeSync';
import { useWhiteboard } from '@/app/hooks/useWhiteboard';
import { useSession } from '@/app/hooks/useSession';
import { useEditorStore } from '@/app/store/editorStore';
import { useSessionStore } from '@/app/store/sessionStore';
import { api } from '@/app/lib/api';
import CodeEditor from '@/app/components/editor/CodeEditor'
import Whiteboard from '@/app/components/whiteboard/Whiteboard';
import ChatPanel from '@/app/components/collaboration/ChatPanel';
import ActiveUsers from '@/app/components/collaboration/ActiveUsers';
import EditorToolbar from '@/app/components/editor/EditorToolbar';
import { Code2, PenTool, MessageSquare, Users, Home } from 'lucide-react';

type ViewMode = 'code' | 'whiteboard' | 'split';

export default function SessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  useAuth();
  const { socket, isConnected } = useSocket();
  const { currentSession, setCurrentSession, isConnected: sessionConnected } = useSessionStore();

  const [viewMode, setViewMode] = useState<ViewMode>('code');
  const [showChat, setShowChat] = useState(true);
  const [loading, setLoading] = useState(true);

  // Initialize hooks
  useCodeSync({ socket, sessionId });
  useWhiteboard({ socket, sessionId });
  useSession({ socket, sessionId });

  useEffect(() => {
    loadSession();
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const response = await api.get(`/sessions/${sessionId}`);
      setCurrentSession(response.data.session);
    } catch (error) {
      console.error('Failed to load session:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-400">Loading session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Top Bar */}
      <div className="glass border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Home className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-semibold">{currentSession?.name}</h1>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${sessionConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                  {sessionConnected ? 'Connected' : 'Disconnected'}
                </span>
                <span>•</span>
                <span>Session ID: {sessionId}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ActiveUsers />
            
            {/* View Mode Selector */}
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-lg">
              <button
                onClick={() => setViewMode('code')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'code' ? 'bg-blue-500 text-white' : 'hover:bg-slate-700'
                }`}
              >
                <Code2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('whiteboard')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'whiteboard' ? 'bg-blue-500 text-white' : 'hover:bg-slate-700'
                }`}
              >
                <PenTool className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('split')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'split' ? 'bg-blue-500 text-white' : 'hover:bg-slate-700'
                }`}
              >
                <Users className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setShowChat(!showChat)}
              className={`p-2 rounded-lg transition-colors ${
                showChat ? 'bg-blue-500 text-white' : 'hover:bg-slate-700'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Editor/Whiteboard Area */}
        <div className={`flex-1 ${showChat ? 'pr-2' : ''}`}>
          {viewMode === 'code' && (
            <div className="h-full flex flex-col">
              <EditorToolbar sessionId={sessionId} socket={socket} />
              <div className="flex-1">
                <CodeEditor sessionId={sessionId} socket={socket} />
              </div>
            </div>
          )}

          {viewMode === 'whiteboard' && (
            <div className="h-full p-4">
              <Whiteboard sessionId={sessionId} socket={socket} />
            </div>
          )}

          {viewMode === 'split' && (
            <div className="h-full flex gap-2 p-2">
              <div className="flex-1 flex flex-col">
                <EditorToolbar sessionId={sessionId} socket={socket} />
                <div className="flex-1">
                  <CodeEditor sessionId={sessionId} socket={socket} />
                </div>
              </div>
              <div className="flex-1">
                <Whiteboard sessionId={sessionId} socket={socket} />
              </div>
            </div>
          )}
        </div>

        {/* Chat Panel */}
        {showChat && (
          <div className="w-80 border-l border-slate-700">
            <ChatPanel sessionId={sessionId} socket={socket} />
          </div>
        )}
      </div>
    </div>
  );
}