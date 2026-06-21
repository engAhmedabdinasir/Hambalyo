import React, { useState } from 'react';
import { Eye, EyeOff, Trash2, X, ShieldAlert } from 'lucide-react';
import type { Message } from './MessageCard';

interface AdminPanelProps {
  messages: Message[];
  onToggleVisibility: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  messages,
  onToggleVisibility,
  onDeleteMessage,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'hambalyo') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Incorrect password. Try "hambalyo".');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/40 backdrop-blur-sm select-none">
      <div className="relative w-full max-w-2xl bg-white border border-gold/30 rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-fade-in">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-100 p-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-burgundy" />
            <h2 className="font-serif text-xl font-bold text-burgundy">
              Moderation Dashboard
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 transition-colors p-1 rounded-full hover:bg-stone-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Login Form if not Authenticated */}
        {!isAuthenticated ? (
          <div className="p-8 text-center flex-1 overflow-y-auto">
            <p className="text-stone-600 text-sm font-sans mb-6">
              Please enter the admin password to moderate wedding wall messages.
            </p>
            <form onSubmit={handleLogin} className="max-w-xs mx-auto space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (hambalyo)"
                className="w-full px-4 py-3 bg-white border border-gold/30 rounded-lg text-stone-800 placeholder-stone-400 text-sm focus:border-burgundy focus:ring-1 focus:ring-burgundy"
                autoFocus
              />
              {error && (
                <p className="text-red-500 text-xs font-sans text-left">{error}</p>
              )}
              <button
                type="submit"
                className="w-full py-3 bg-burgundy text-white font-sans text-xs tracking-wider uppercase font-bold rounded-lg hover:bg-burgundy/90 transition-all shadow-md cursor-pointer"
              >
                Authenticate
              </button>
            </form>
          </div>
        ) : (
          /* Moderation List */
          <div className="flex-1 overflow-y-auto p-6 space-y-4 select-text">
            {messages.length === 0 ? (
              <p className="text-stone-500 font-serif italic text-center py-12">
                No messages to moderate.
              </p>
            ) : (
              <div className="divide-y divide-stone-100">
                {messages.map((msg) => (
                  <div key={msg.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-serif font-bold text-burgundy text-sm truncate">
                          {msg.guest_name}
                        </span>
                        <span className="text-[9px] font-sans tracking-widest uppercase font-semibold text-stone-400 bg-stone-100 px-2 py-0.5 rounded">
                          {msg.relationship}
                        </span>
                        {!msg.is_visible && (
                          <span className="text-[9px] font-sans tracking-widest uppercase font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                        "{msg.message_text}"
                      </p>
                    </div>

                    {/* Moderation Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onToggleVisibility(msg.id)}
                        title={msg.is_visible ? 'Hide Message' : 'Show Message'}
                        className={`p-2 rounded-lg border transition-all ${
                          msg.is_visible
                            ? 'border-stone-200 text-stone-600 hover:bg-stone-50'
                            : 'border-red-200 text-red-500 bg-red-50 hover:bg-red-100'
                        }`}
                      >
                        {msg.is_visible ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => onDeleteMessage(msg.id)}
                        title="Delete Message"
                        className="p-2 rounded-lg border border-stone-200 text-stone-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-stone-100 p-4 bg-stone-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 border border-stone-200 text-stone-600 text-xs font-semibold rounded-lg hover:bg-stone-100 transition-all"
          >
            {isAuthenticated ? 'Done' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};
