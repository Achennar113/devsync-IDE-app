'use client';

import { useState } from 'react';
import { X, LogIn } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/app/lib/api';

interface JoinSessionProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function JoinSession({ isOpen, onClose }: JoinSessionProps) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!sessionId.trim()) {
      setError('Session ID is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.post(`/sessions/${sessionId}/join`);
      router.push(`/session/${sessionId}`);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to join session. Check the session ID.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <div className="glass w-full max-w-md rounded-2xl p-8 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Join Session</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              Session ID
            </label>
            <input
              type="text"
              value={sessionId}
              onChange={(e) => setSessionId(e.target.value.toUpperCase())}
              placeholder="A3X9K7W2P1"
              maxLength={10}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono text-lg tracking-wider text-center"
            />
            <p className="mt-2 text-sm text-gray-400">
              Enter the 10-character session code shared by your teammate
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !sessionId.trim()}
              className="flex-1 px-4 py-3 bg-linear-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Join Session
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}