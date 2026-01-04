'use client';

import { useState, useRef, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import { useSession } from '@/app/hooks/useSession';
import { useSessionStore } from '@/app/store/sessionStore';
import { useAuthStore } from '@/app/store/authStore';
import { Send } from 'lucide-react';
import { formatTimestamp } from '@/app/lib/utils';

interface ChatPanelProps {
  sessionId: string;
  socket: Socket | null;
}

export default function ChatPanel({ sessionId, socket }: ChatPanelProps) {
  const { user } = useAuthStore();
  const { messages } = useSessionStore();
  const { sendMessage, startTyping, stopTyping } = useSession({ socket, sessionId });
  
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInputChange = (value: string) => {
    setInput(value);

    if (!isTyping && value.trim()) {
      setIsTyping(true);
      startTyping();
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      stopTyping();
    }, 1000);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    sendMessage(input);
    setInput('');
    setIsTyping(false);
    stopTyping();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-800">
      {/* Header */}
      <div className="p-4 border-b border-slate-700">
        <h3 className="font-semibold">Chat</h3>
        <p className="text-sm text-gray-400">{messages.length} messages</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.userId === user?._id ? 'flex-row-reverse' : ''
            }`}
          >
            <img
              src={message.userAvatar || `https://ui-avatars.com/api/?name=${message.userName}`}
              alt={message.userName}
              className="w-8 h-8 rounded-full flex-shrink-0"
            />
            <div
              className={`flex-1 max-w-xs ${
                message.userId === user?._id ? 'text-right' : ''
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">{message.userName}</span>
                <span className="text-xs text-gray-500">
                  {formatTimestamp(message.timestamp)}
                </span>
              </div>
              <div
                className={`inline-block px-3 py-2 rounded-lg ${
                  message.userId === user?._id
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-700'
                }`}
              >
                {message.message}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 bg-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-2 bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}