'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Code,
  Users,
  FileText,
  LogOut,
  Menu,
  X,
  Palette,
  Save,
  Settings,
} from 'lucide-react';

import { socketService } from '@/lib/socket';
import { workspaceAPI, notesAPI } from '@/lib/api';
import CodeEditor from '@/components/CodeEditor';
import Whiteboard from '@/components/Whiteboard';
import Notes from '@/components/Notes';
import Sidebar from '@/components/Sidebar';
import { Workspace, Note, ActiveUser } from '@/types';

import { runJavaScript } from '@/lib/codeRunner';
import { runRemoteCode } from '@/lib/remoteExecutor';
import OutputPanel from '@/components/OutputPanel';

export default function WorkspacePage() {
  const router = useRouter();
  const params = useParams();
  const workspaceId = params.id as string;

  const [activeTab, setActiveTab] = useState<'editor' | 'whiteboard' | 'notes'>(
    'editor'
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  const [code, setCode] = useState('// Start coding...');
  const [language, setLanguage] = useState('typescript');

  const [notes, setNotes] = useState<Note[]>([]);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [user, setUser] = useState<any>(null);
  const [connected, setConnected] = useState(false);

  const [output, setOutput] = useState<string[]>([]);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userData) {
      setUser(JSON.parse(userData));
    }

    loadWorkspace();
    loadNotes();

    const socket = socketService.connect(token);

    socket.on('connect', () => {
      setConnected(true);
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      socket.emit('join-workspace', workspaceId, userData.username);
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('code-update', (newCode: string) => {
      setCode(newCode);
    });

    socket.on('active-users', (users: ActiveUser[]) => {
      setActiveUsers(users);
    });

    socket.on('note-update', ({ noteId, content }: any) => {
      setNotes((prev) =>
        prev.map((note) =>
          note._id === noteId ? { ...note, content } : note
        )
      );
    });

    return () => {
      socketService.disconnect();
    };
  }, [workspaceId, router]);

  const loadWorkspace = async () => {
    try {
      const response = await workspaceAPI.getById(workspaceId);
      setWorkspace(response.data);
      setCode(response.data.code);
    } catch (error) {
      console.error('Failed to load workspace', error);
    }
  };

  const loadNotes = async () => {
    try {
      const response = await notesAPI.getByWorkspace(workspaceId);
      setNotes(response.data);
    } catch (error) {
      console.error('Failed to load notes', error);
    }
  };

  const handleCodeChange = useCallback(
    (newCode: string) => {
      setCode(newCode);
      socketService.emit('code-change', { workspaceId, code: newCode });
    },
    [workspaceId]
  );

  const handleSave = async () => {
    try {
      await workspaceAPI.update(workspaceId, code);
      alert('Workspace saved!');
    } catch (error) {
      console.error('Failed to save workspace', error);
    }
  };

  // 🔥 RUN CODE (JS local, Python/Java backend)
  const handleRun = async () => {
    setRunError(null);
    setOutput([]);

    try {
      if (language === 'javascript' || language === 'typescript') {
        const result = runJavaScript(code);
        setOutput(result.output);
        setRunError(result.error);
        return;
      }

      const backendOutput = await runRemoteCode(language, code);
      setOutput(backendOutput.split('\n'));
    } catch (err: any) {
      setRunError(
        err.response?.data?.error ||
          err.message ||
          'Execution failed'
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (!workspace) {
    return (
      <div className="h-screen w-full bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading workspace...</div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-gray-900 text-gray-100 flex flex-col">
      {/* TOP BAR */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Code className="w-6 h-6 text-blue-500" />
            <span className="text-xl font-bold">{workspace.name}</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
            <div
              className={`w-2 h-2 rounded-full ${
                connected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span>{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRun}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded text-sm"
          >
            ▶ Run
          </button>

          <button
            onClick={handleSave}
            className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm"
          >
            <Save className="w-4 h-4" />
            Save
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded">
            <Users className="w-4 h-4 text-green-400" />
            <span className="text-sm">{activeUsers.length} Online</span>
          </div>

          <button className="p-2 hover:bg-gray-700 rounded">
            <Settings className="w-5 h-5" />
          </button>

          <button
            onClick={handleLogout}
            className="p-2 hover:bg-gray-700 rounded text-red-400"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          activeUsers={activeUsers}
          currentUserId={user?.id}
        />

        <div className="flex-1 flex flex-col">
          <div className="bg-gray-800 border-b border-gray-700 flex items-center px-2">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-700 rounded mr-2"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 ${
                activeTab === 'editor'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Code className="w-4 h-4" />
              Code Editor
            </button>

            <button
              onClick={() => setActiveTab('whiteboard')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 ${
                activeTab === 'whiteboard'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Palette className="w-4 h-4" />
              Whiteboard
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 ${
                activeTab === 'notes'
                  ? 'border-blue-500 text-blue-500'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              Notes
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {activeTab === 'editor' && (
              <div className="h-full grid grid-cols-2">
                <div className="border-r border-gray-700 flex flex-col">
                  <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center gap-4">
                    <label className="text-sm text-gray-400">Language:</label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="px-3 py-1 bg-gray-900 border border-gray-700 rounded text-sm"
                    >
                      <option value="typescript">TypeScript</option>
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                    </select>
                  </div>

                  <div className="flex-1">
                    <CodeEditor
                      code={code}
                      onChange={handleCodeChange}
                      language={language}
                    />
                  </div>
                </div>

                <OutputPanel output={output} error={runError} />
              </div>
            )}

            {activeTab === 'whiteboard' && (
              <Whiteboard workspaceId={workspaceId} />
            )}

            {activeTab === 'notes' && (
              <Notes
                workspaceId={workspaceId}
                notes={notes}
                onNotesChange={setNotes}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
