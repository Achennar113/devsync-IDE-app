'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from './store/authStore';
import { Code2, Users, Video, MessageSquare } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        {/* Hero Section */}
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
            DevSync
          </h1>
          <p className="text-2xl text-gray-300 mb-8">
            Code Together, Create Together
          </p>
          <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
            Real-time collaborative IDE with Monaco Editor, whiteboard, and chat.
            Work seamlessly with your team from anywhere.
          </p>
          <button
            onClick={() => router.push('/auth/signin')}
            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:scale-105 transform transition-all shadow-lg hover:shadow-xl"
          >
            Get Started Free
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
          <FeatureCard
            icon={<Code2 className="w-8 h-8" />}
            title="Monaco Editor"
            description="VS Code-powered editor with syntax highlighting and IntelliSense"
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Real-time Collaboration"
            description="See cursor positions and edits from all participants instantly"
          />
          <FeatureCard
            icon={<Video className="w-8 h-8" />}
            title="Whiteboard"
            description="Draw, sketch, and visualize ideas together on a shared canvas"
          />
          <FeatureCard
            icon={<MessageSquare className="w-8 h-8" />}
            title="Live Chat"
            description="Communicate with your team without leaving the editor"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: any) {
  return (
    <div className="glass p-6 rounded-xl hover:scale-105 transition-transform">
      <div className="text-blue-400 mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
  );
}