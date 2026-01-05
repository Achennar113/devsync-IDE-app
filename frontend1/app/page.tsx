'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Code, Users, Zap, Shield } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/workspace/create');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Code className="w-16 h-16 text-blue-500" />
            <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              DevSync
            </h1>
          </div>
          <p className="text-2xl text-gray-300 mb-8">
            Real-Time Collaborative IDE for Modern Teams
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push('/register')}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-semibold transition transform hover:scale-105"
            >
              Get Started
            </button>
            <button
              onClick={() => router.push('/login')}
              className="px-8 py-4 bg-gray-700 hover:bg-gray-600 rounded-lg text-lg font-semibold transition transform hover:scale-105"
            >
              Sign In
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-gray-800 bg-opacity-50 backdrop-blur p-8 rounded-xl border border-gray-700">
            <Users className="w-12 h-12 text-blue-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Real-Time Collaboration</h3>
            <p className="text-gray-400">
              Code together with your team in real-time. See changes instantly as they happen.
            </p>
          </div>

          <div className="bg-gray-800 bg-opacity-50 backdrop-blur p-8 rounded-xl border border-gray-700">
            <Zap className="w-12 h-12 text-yellow-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
            <p className="text-gray-400">
              Powered by Redis and Socket.io for instant synchronization across all users.
            </p>
          </div>

          <div className="bg-gray-800 bg-opacity-50 backdrop-blur p-8 rounded-xl border border-gray-700">
            <Shield className="w-12 h-12 text-green-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Secure & Private</h3>
            <p className="text-gray-400">
              JWT authentication and secure workspaces keep your code safe.
            </p>
          </div>
        </div>

        {/* Features List */}
        <div className="mt-20 bg-gray-800 bg-opacity-30 backdrop-blur p-10 rounded-xl border border-gray-700">
          <h2 className="text-3xl font-bold mb-8 text-center">Everything You Need</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                ✓
              </div>
              <div>
                <h4 className="font-semibold mb-1">Real-Time Code Editor</h4>
                <p className="text-gray-400 text-sm">Syntax highlighting and live collaboration</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                ✓
              </div>
              <div>
                <h4 className="font-semibold mb-1">Collaborative Whiteboard</h4>
                <p className="text-gray-400 text-sm">Draw and brainstorm together</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                ✓
              </div>
              <div>
                <h4 className="font-semibold mb-1">Shared Notes</h4>
                <p className="text-gray-400 text-sm">Keep track of ideas and tasks</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-1">
                ✓
              </div>
              <div>
                <h4 className="font-semibold mb-1">User Presence</h4>
                <p className="text-gray-400 text-sm">See who's online and what they're working on</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}