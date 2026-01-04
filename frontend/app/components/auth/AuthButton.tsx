'use client';

import { useAuthStore } from '@/app/store/authStore';
import { useRouter } from 'next/navigation';
import { Chrome, LogOut, User } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function AuthButton() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();

  const handleSignIn = () => {
    window.location.href = `${API_URL}/api/auth/google`;
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!isAuthenticated || !user) {
    return (
      <button
        onClick={handleSignIn}
        className="flex items-center gap-2 px-6 py-2.5 bg-white text-gray-800 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-lg hover:shadow-xl"
      >
        <Chrome className="w-5 h-5" />
        Sign In
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-3 px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="font-medium">{user.name}</span>
      </div>
      <button
        onClick={handleLogout}
        className="p-2.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
        title="Logout"
      >
        <LogOut className="w-5 h-5" />
      </button>
    </div>
  );
}
