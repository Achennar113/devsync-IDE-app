'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Code, Plus, Folder, Clock, Users, LogOut } from 'lucide-react';
import { workspaceAPI } from '@/lib/api';
import { Workspace } from '@/types';

export default function CreateWorkspace() {
  const router = useRouter();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceName, setWorkspaceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [user, setUser] = useState<any>(null);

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

    loadWorkspaces();
  }, [router]);

  const loadWorkspaces = async () => {
    setLoadingWorkspaces(true);
    try {
      const response = await workspaceAPI.getAll();
      setWorkspaces(response.data);
    } catch (error) {
      console.error('Failed to load workspaces', error);
    } finally {
      setLoadingWorkspaces(false);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;

    setLoading(true);
    try {
      const response = await workspaceAPI.create(workspaceName);
      router.push(`/workspace/${response.data._id}`);
    } catch (error) {
      console.error('Failed to create workspace', error);
      alert('Failed to create workspace. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Code className="w-8 h-8 text-blue-500" />
            <h1 className="text-2xl font-bold">DevSync</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400">Welcome, {user?.username || 'User'}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Create New Workspace */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur rounded-xl border border-gray-700 p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Plus className="w-6 h-6 text-blue-500" />
            Create New Workspace
          </h2>
          <form onSubmit={handleCreateWorkspace} className="flex gap-4">
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="Enter workspace name (e.g., My React Project)..."
              className="flex-1 px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-blue-500 transition"
              required
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {loading ? 'Creating...' : 'Create'}
            </button>
          </form>
          <p className="text-sm text-gray-400 mt-3">
            Create a new collaborative workspace and start coding with your team in real-time.
          </p>
        </div>

        {/* Recent Workspaces */}
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Folder className="w-6 h-6 text-blue-500" />
            Your Workspaces
          </h2>
          
          {loadingWorkspaces ? (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur rounded-xl border border-gray-700 p-12 text-center">
              <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-400 text-lg">Loading workspaces...</p>
            </div>
          ) : workspaces.length === 0 ? (
            <div className="bg-gray-800 bg-opacity-30 backdrop-blur rounded-xl border border-gray-700 p-12 text-center">
              <Folder className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-2">No workspaces yet</p>
              <p className="text-gray-500 text-sm">Create your first workspace to get started!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workspaces.map((workspace) => (
                <div
                  key={workspace._id}
                  onClick={() => router.push(`/workspace/${workspace._id}`)}
                  className="bg-gray-800 bg-opacity-50 backdrop-blur rounded-xl border border-gray-700 p-6 cursor-pointer hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition transform hover:scale-105"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-lg">
                        <Code className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{workspace.name}</h3>
                        <p className="text-sm text-gray-400 capitalize">{workspace.language}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span>Updated {new Date(workspace.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>
                        {workspace.collaborators?.length || 0} collaborator
                        {(workspace.collaborators?.length || 0) !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        by {workspace.owner?.username || 'Unknown'}
                      </span>
                      <span className="text-xs text-blue-400 font-semibold">
                        Click to open →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}