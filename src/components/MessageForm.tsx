import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

interface MessageFormProps {
  onSuccess: (name: string, relationship: string, text: string) => void;
}

const RELATIONSHIP_OPTIONS = [
  { value: 'waalid', label: 'Waalid (Parent)' },
  { value: 'walaal', label: 'Walaal (Sibling)' },
  { value: 'saaxiib', label: 'Saaxiib (Friend)' },
  { value: 'xiriir', label: 'Xiriir (Relative)' },
  { value: 'macallin', label: 'Macallin (Teacher / Mentor)' },
  { value: 'jaar', label: 'Jaar (Neighbor)' },
];

export const MessageForm: React.FC<MessageFormProps> = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Simple local rate limiter using localStorage timestamps
  const checkRateLimit = (): boolean => {
    const now = Date.now();
    const historyJson = localStorage.getItem('hambalyo_post_history');
    let history: number[] = historyJson ? JSON.parse(historyJson) : [];
    
    // Filter history for timestamps within the last 60 seconds
    history = history.filter(time => now - time < 60000);
    
    if (history.length >= 3) {
      return false; // Rate limit exceeded
    }
    
    // Record new timestamp
    history.push(now);
    localStorage.setItem('hambalyo_post_history', JSON.stringify(history));
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (name.length > 50) {
      setError('Name must be 50 characters or less.');
      return;
    }
    if (!relationship) {
      setError('Please select your relationship to the couple.');
      return;
    }
    if (!message.trim()) {
      setError('Please write a message.');
      return;
    }
    if (message.length > 300) {
      setError('Message must be 300 characters or less.');
      return;
    }

    // Rate Limit Check
    if (!checkRateLimit()) {
      setError('Too many posts. You can send up to 3 messages per minute.');
      return;
    }

    setSubmitting(true);

    // Simulate API delay for a polished premium feel
    setTimeout(() => {
      onSuccess(name.trim(), relationship, message.trim());
      setSubmitting(false);
      setSubmitted(true);
      
      // Reset form
      setName('');
      setRelationship('');
      setMessage('');
    }, 1000);
  };

  if (submitted) {
    return (
      <div className="bg-white border border-gold/30 rounded-xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] text-center flex flex-col items-center justify-center min-h-[400px] animate-fade-in">
        <CheckCircle2 className="w-16 h-16 text-burgundy mb-4 animate-bounce" />
        <h3 className="font-serif text-2xl font-bold text-burgundy mb-3">
          Mahadsanid!
        </h3>
        <p className="text-stone-600 font-serif italic text-sm md:text-base mb-6 max-w-xs leading-relaxed">
          Your warm wishes have been shared with the newlyweds.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="px-6 py-2.5 bg-burgundy text-white font-sans text-xs tracking-wider uppercase font-semibold rounded-lg hover:bg-burgundy/90 active:scale-95 transition-all duration-200 shadow-md"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gold/30 rounded-xl p-6 md:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.03)] transition-all duration-300">
      <h3 className="font-serif text-xl md:text-2xl font-bold text-burgundy text-left mb-6">
        Leave a Message
      </h3>

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        {/* Guest Name Input */}
        <div>
          <label className="block text-[10px] tracking-widest uppercase font-bold text-stone-500 mb-2">
            Your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            disabled={submitting}
            placeholder="e.g. Aisha"
            className="w-full px-4 py-3 bg-white border border-gold/30 rounded-lg text-stone-800 placeholder-stone-400 font-sans text-sm focus:border-burgundy focus:ring-1 focus:ring-burgundy disabled:opacity-50"
          />
          <div className="flex justify-end text-[10px] text-stone-400 mt-1">
            {name.length}/50
          </div>
        </div>

        {/* Relationship Picker */}
        <div>
          <label className="block text-[10px] tracking-widest uppercase font-bold text-stone-500 mb-2">
            Relationship
          </label>
          <div className="relative">
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              disabled={submitting}
              className="w-full appearance-none px-4 py-3 bg-white border border-gold/30 rounded-lg text-stone-800 font-sans text-sm focus:border-burgundy focus:ring-1 focus:ring-burgundy disabled:opacity-50 pr-10"
            >
              <option value="" disabled>Select Relationship...</option>
              {RELATIONSHIP_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="text-stone-800">
                  {opt.label}
                </option>
              ))}
            </select>
            {/* Custom dropdown arrow */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Message Input */}
        <div>
          <label className="block text-[10px] tracking-widest uppercase font-bold text-stone-500 mb-2">
            Your Message
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={300}
            rows={5}
            disabled={submitting}
            placeholder="Share your wishes..."
            className="w-full px-4 py-3 bg-white border border-gold/30 rounded-lg text-stone-800 placeholder-stone-400 font-sans text-sm focus:border-burgundy focus:ring-1 focus:ring-burgundy disabled:opacity-50 resize-none"
          />
          <div className="flex justify-between text-[10px] text-stone-400 mt-1">
            <span className="text-red-400 font-sans">{error}</span>
            <span>{message.length}/300</span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center py-3.5 bg-burgundy text-white font-sans text-xs tracking-widest uppercase font-bold rounded-lg hover:bg-burgundy/90 active:scale-[0.98] transition-all duration-200 shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Send className="w-3.5 h-3.5 mr-2 -rotate-12" />
              Post Message
            </>
          )}
        </button>
      </form>
    </div>
  );
};
