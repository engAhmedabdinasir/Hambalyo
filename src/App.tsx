import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { MessageForm } from './components/MessageForm';
import { MessageCard } from './components/MessageCard';
import type { Message } from './components/MessageCard';
import { AdminPanel } from './components/AdminPanel';
import { Heart, Sparkles, Gift, BookOpen, Loader2, AlertCircle } from 'lucide-react';
import {
  supabase,
  fetchMessages,
  insertMessage,
  toggleVisibility,
  deleteMessage,
  isPlaceholder,
  saveUserAnonKey,
} from './lib/supabase';

function App() {
  const [activeTab, setActiveTab] = useState('GALLERY');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(20);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [userKeyInput, setUserKeyInput] = useState('');


  // ─── Initial data load ────────────────────────────────────────────────────
  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    const data = await fetchMessages();
    if (data.length === 0 && !import.meta.env.VITE_SUPABASE_URL?.includes('your-project')) {
      // Could be a real empty table or a connection error — show empty state
    }
    setMessages(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // ─── Real-time subscription ───────────────────────────────────────────────
  useEffect(() => {
    if (isPlaceholder) return;

    const channel = supabase
      .channel('messages-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => {
            // Avoid duplicates (in case optimistic update already added it)
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [newMsg, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        (payload) => {
          const updated = payload.new as Message;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? updated : m))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages' },
        (payload) => {
          const deleted = payload.old as { id: string };
          setMessages((prev) => prev.filter((m) => m.id !== deleted.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // ─── Add new message ──────────────────────────────────────────────────────
  const handleAddMessage = async (name: string, relationship: string, text: string) => {
    // Optimistic update for instant UI feedback
    const optimisticMsg: Message = {
      id: `optimistic-${Date.now()}`,
      guest_name: name,
      relationship,
      message_text: text,
      created_at: new Date().toISOString(),
      is_visible: true,
    };
    setMessages((prev) => [optimisticMsg, ...prev]);

    // Fire confetti immediately for a premium feel
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#C5A880', '#6B1D2F', '#FFFFFF', '#FAF9F6'],
      ticks: 200,
    });

    // Persist to Supabase
    const inserted = await insertMessage(name, relationship, text);

    if (inserted) {
      // Replace optimistic entry with the real one from the DB
      setMessages((prev) =>
        prev.map((m) => (m.id === optimisticMsg.id ? inserted : m))
      );
    } else {
      // Roll back optimistic update on failure
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
      alert('Failed to save your message. Please try again.');
    }
  };

  // ─── Admin: toggle visibility ─────────────────────────────────────────────
  const handleToggleVisibility = async (id: string) => {
    const msg = messages.find((m) => m.id === id);
    if (!msg) return;

    const newVisibility = !msg.is_visible;

    // Optimistic update
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, is_visible: newVisibility } : m))
    );

    const ok = await toggleVisibility(id, newVisibility);
    if (!ok) {
      // Roll back
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_visible: msg.is_visible } : m))
      );
    }
  };

  // ─── Admin: delete message ────────────────────────────────────────────────
  const handleDeleteMessage = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this message?')) return;

    const backup = messages.find((m) => m.id === id);

    // Optimistic update
    setMessages((prev) => prev.filter((m) => m.id !== id));

    const ok = await deleteMessage(id);
    if (!ok && backup) {
      // Roll back
      setMessages((prev) => [backup, ...prev]);
      alert('Failed to delete the message. Please try again.');
    }
  };

  // ─── Derived state ────────────────────────────────────────────────────────
  const displayMessages = messages.filter((m) => m.is_visible);
  const paginatedMessages = displayMessages.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-ivory flex flex-col justify-between">
      <div>
        {/* Stationery Header */}
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {isPlaceholder && (
            <div className="mb-8 bg-amber-50/80 border border-amber-200/60 rounded-xl p-5 text-amber-900 text-sm flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-amber-950">⚠️ Currently in Demo Mode (Local Storage)</p>
                  <p className="text-amber-800 text-xs mt-1 leading-relaxed">
                    The app is falling back to Local Storage because your Supabase <strong>Anon Public Key</strong> is not configured in <code>.env.local</code>.
                    Paste your <code>anon</code> key (from Settings ⚙️ ➔ API) here to connect instantly:
                  </p>
                </div>
              </div>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (userKeyInput.trim()) {
                    saveUserAnonKey(userKeyInput.trim());
                    window.location.reload();
                  }
                }}
                className="flex items-center gap-2 w-full md:w-auto"
              >
                <input
                  type="text"
                  placeholder="Paste Supabase anon key here..."
                  value={userKeyInput}
                  onChange={(e) => setUserKeyInput(e.target.value)}
                  className="px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-xs w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 text-white font-bold text-xs rounded-lg hover:bg-amber-700 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
                >
                  Connect
                </button>
              </form>
            </div>
          )}

          {activeTab === 'GALLERY' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

              {/* Left Column: Input Form (sticky on desktop) */}
              <div className="lg:col-span-1 lg:sticky lg:top-8">
                <MessageForm onSuccess={handleAddMessage} />
              </div>

              {/* Right Column: Messages Grid */}
              <div className="lg:col-span-2">

                {/* Loading State */}
                {loading && (
                  <div className="flex flex-col items-center justify-center py-24 text-stone-400">
                    <Loader2 className="w-10 h-10 animate-spin text-gold mb-4" />
                    <p className="font-serif italic text-sm">Loading blessings…</p>
                  </div>
                )}

                {/* Error State */}
                {!loading && error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                    <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
                    <p className="text-red-600 font-sans text-sm mb-4">{error}</p>
                    <button
                      onClick={loadMessages}
                      className="px-4 py-2 bg-burgundy text-white text-xs font-semibold rounded-lg hover:bg-burgundy/90 transition-all"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {/* Empty State */}
                {!loading && !error && displayMessages.length === 0 && (
                  <div className="bg-white border border-gold/20 rounded-xl p-12 text-center shadow-[0_8px_30px_rgba(0,0,0,0.01)] border-t-2 border-t-gold/30">
                    <Heart className="w-12 h-12 text-gold/60 mx-auto mb-4 animate-pulse" />
                    <p className="font-serif italic text-stone-500 text-base">
                      No messages on the wall yet. Be the first to leave a blessing!
                    </p>
                  </div>
                )}

                {/* Messages Grid */}
                {!loading && !error && displayMessages.length > 0 && (
                  <div>
                    {/* Live indicator */}
                    <div className="flex items-center gap-2 mb-5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="text-[10px] font-sans font-semibold tracking-widest uppercase text-stone-400">
                        Live · {displayMessages.length} {displayMessages.length === 1 ? 'blessing' : 'blessings'}
                      </span>
                    </div>

                    {/* Masonry Columns */}
                    <div className="masonry-grid columns-1 md:columns-2 gap-6">
                      {paginatedMessages.map((msg, index) => (
                        <MessageCard key={msg.id} message={msg} index={index} />
                      ))}
                    </div>

                    {/* Pagination / Load More */}
                    {displayMessages.length > visibleCount && (
                      <div className="flex justify-center mt-8">
                        <button
                          onClick={() => setVisibleCount((prev) => prev + 20)}
                          className="px-6 py-2.5 border border-gold text-burgundy font-sans text-xs tracking-widest uppercase font-bold rounded-lg bg-white hover:bg-gold/10 active:scale-95 transition-all duration-200 shadow-sm cursor-pointer"
                        >
                          Load More Messages
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'STORY' && (
            <div className="max-w-2xl mx-auto bg-white border border-gold/30 rounded-xl p-8 md:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.03)] border-t-2 border-t-gold/60 animate-fade-in">
              <div className="flex justify-center mb-6">
                <BookOpen className="w-12 h-12 text-burgundy" />
              </div>
              <h2 className="font-serif text-3xl text-burgundy font-bold text-center mb-6">
                Our Love Story
              </h2>
              <div className="w-16 border-t border-gold/50 mx-auto mb-8" />
              <div className="space-y-6 text-stone-700 font-sans text-sm md:text-base leading-relaxed text-justify">
                <p>
                  Every great love story starts with a spark, and ours was no exception. From our very first meeting in the heart of Mogadishu, we knew there was something extraordinary drawing us together. Over the years, that initial spark grew into a deep, unwavering companionship built on laughter, shared dreams, and values.
                </p>
                <p>
                  Through life's simple details and greatest adventures, we've supported one another's ambitions and celebrated every milestone hand-in-hand. Today, surrounded by our beloved family and friends, we take the most sacred step of our journey as we unite under Allah's blessings in holy matrimony.
                </p>
                <p className="font-serif italic text-burgundy text-center pt-4 text-lg">
                  "Guurkiinna guur khayr, guuloow ka yeel."
                </p>
              </div>
            </div>
          )}

          {activeTab === 'REGISTRY' && (
            <div className="max-w-2xl mx-auto bg-white border border-gold/30 rounded-xl p-8 md:p-12 shadow-[0_8px_30px_rgba(0,0,0,0.03)] border-t-2 border-t-gold/60 animate-fade-in text-center">
              <div className="flex justify-center mb-6">
                <Gift className="w-12 h-12 text-burgundy animate-bounce" />
              </div>
              <h2 className="font-serif text-3xl text-burgundy font-bold mb-6">
                Wedding Registry
              </h2>
              <div className="w-16 border-t border-gold/50 mx-auto mb-8" />
              <p className="text-stone-600 font-sans text-sm md:text-base max-w-md mx-auto mb-8 leading-relaxed">
                Your presence on our special day is the greatest gift of all. However, if you wish to honor us with a gift, we have set up the following registries.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
                <a
                  href="#honeyfund"
                  onClick={(e) => { e.preventDefault(); alert('Mocking Honeyfund Registry Click'); }}
                  className="p-6 border border-gold/30 rounded-xl hover:border-burgundy hover:bg-gold/5 transition-all group"
                >
                  <Sparkles className="w-6 h-6 text-gold group-hover:text-burgundy mx-auto mb-2 transition-colors" />
                  <h4 className="font-serif font-bold text-burgundy">Honeymoon Fund</h4>
                  <p className="text-xs text-stone-500 mt-1">Help us build our dream honeymoon trip.</p>
                </a>
                <a
                  href="#charity"
                  onClick={(e) => { e.preventDefault(); alert('Mocking Charity Registry Click'); }}
                  className="p-6 border border-gold/30 rounded-xl hover:border-burgundy hover:bg-gold/5 transition-all group"
                >
                  <Heart className="w-6 h-6 text-gold group-hover:text-burgundy mx-auto mb-2 transition-colors" />
                  <h4 className="font-serif font-bold text-burgundy">Charity Donation</h4>
                  <p className="text-xs text-stone-500 mt-1">Support water well projects in East Africa.</p>
                </a>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-stone-200/80 bg-stone-50/50 py-8 mt-16 text-center select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs md:text-sm font-sans text-stone-500">
          <div
            className="font-serif font-bold text-lg text-burgundy tracking-wider cursor-pointer"
            onClick={() => setActiveTab('GALLERY')}
          >
            Hambalyo
          </div>
          <div>© 2024 Hambalyo Digital Wedding Stationery. Crafted with love.</div>
          <div className="flex gap-4">
            <a href="#privacy" onClick={(e) => { e.preventDefault(); alert('Mock Privacy Policy'); }} className="hover:underline hover:text-stone-700">Privacy</a>
            <span>•</span>
            <a href="#terms" onClick={(e) => { e.preventDefault(); alert('Mock Terms'); }} className="hover:underline hover:text-stone-700">Terms</a>
            <span>•</span>
            <a href="#contact" onClick={(e) => { e.preventDefault(); alert('Mock Contact'); }} className="hover:underline hover:text-stone-700">Contact</a>
            <span>•</span>
            <button
              onClick={() => setIsAdminOpen(true)}
              className="text-burgundy font-semibold hover:underline cursor-pointer"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </footer>

      {/* Admin Moderation Overlay */}
      {isAdminOpen && (
        <AdminPanel
          messages={messages}
          onToggleVisibility={handleToggleVisibility}
          onDeleteMessage={handleDeleteMessage}
          onClose={() => setIsAdminOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
