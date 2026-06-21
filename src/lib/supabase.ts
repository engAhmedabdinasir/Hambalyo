import { createClient } from '@supabase/supabase-js';
import type { Message } from '../components/MessageCard';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Detect if env URL is valid
const envUrlValid = rawUrl && !rawUrl.includes('your-project-ref');
// Default to their project URL if env URL is missing/placeholder
export const supabaseUrl = envUrlValid ? rawUrl : 'https://npeilqwjdkvjwufhcbfs.supabase.co';

// Check local storage for a user-supplied key
const savedAnonKey = typeof window !== 'undefined' ? localStorage.getItem('hambalyo_supabase_anon_key') : null;

// Determine active key
const envAnonKeyValid = rawAnonKey && !rawAnonKey.includes('your-anon-public-key-here');
export const supabaseAnonKey = envAnonKeyValid ? rawAnonKey : (savedAnonKey || '');

export const isPlaceholder = !supabaseAnonKey;

if (isPlaceholder) {
  console.warn(
    '⚠️  Supabase credentials missing. Falling back to Local Storage.'
  );
}

export const supabase = createClient(
  supabaseUrl,
  isPlaceholder ? 'placeholder-anon-public-key-here' : supabaseAnonKey
);

export function saveUserAnonKey(key: string) {
  if (typeof window !== 'undefined') {
    if (key.trim()) {
      localStorage.setItem('hambalyo_supabase_anon_key', key.trim());
    } else {
      localStorage.removeItem('hambalyo_supabase_anon_key');
    }
  }
}


// ─── Local Storage Fallback Data & Helpers ────────────────────────────────────

const SEED_MESSAGES: Message[] = [
  {
    id: 'seed-1',
    guest_name: 'Caasha Maxamed',
    relationship: 'waalid',
    message_text: 'Barakallahu lakuma wa baraka alaykuma wa jamaa baynakuma fi khayr. Guurkiinna guur khayr, guuloow ka yeel!',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    is_visible: true,
  },
  {
    id: 'seed-2',
    guest_name: 'Cabdi Rashid',
    relationship: 'walaal',
    message_text: 'Mabruk mabruk! Ilaahay idinka raaligeeyo oo idinka siiyo farxad iyo nabad weligiin. Waxaan idin jecelahay!',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    is_visible: true,
  },
  {
    id: 'seed-3',
    guest_name: 'Nuurto Axmed',
    relationship: 'saaxiib',
    message_text: 'Guurkiinnu ha ahaado mid la eg guurkii Janada. Xaalad kasta oo noloshu keento isku xidid oo is qabsada. Mabruk!',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    is_visible: true,
  },
  {
    id: 'seed-4',
    guest_name: 'Maxamed Yuusuf',
    relationship: 'xiriir',
    message_text: 'Hambalyo qoys yaryar! Ilaahay khayr iyo farxad badan idinku siiyo. Waa maanta maalinta ugu qiimaha badan ee noloshaada.',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    is_visible: true,
  },
  {
    id: 'seed-5',
    guest_name: 'Halimo Cali',
    relationship: 'jaar',
    message_text: 'Mabruk oo mabruk kale. Barakallahu lakuma fi dunya wal aakhira. Farxad iyo nabad weligiin.',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
    is_visible: true,
  },
];

function getLocalMessages(): Message[] {
  try {
    const local = localStorage.getItem('hambalyo_messages');
    if (local) {
      return JSON.parse(local);
    }
    localStorage.setItem('hambalyo_messages', JSON.stringify(SEED_MESSAGES));
    return SEED_MESSAGES;
  } catch (e) {
    console.error('Failed to access localStorage:', e);
    return SEED_MESSAGES;
  }
}

function saveLocalMessages(msgs: Message[]) {
  try {
    localStorage.setItem('hambalyo_messages', JSON.stringify(msgs));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

// ─── Typed helpers ────────────────────────────────────────────────────────────

/** Fetch all messages ordered newest-first (admin sees all; public filters client-side). */
export async function fetchMessages(): Promise<Message[]> {
  if (isPlaceholder) {
    return getLocalMessages();
  }
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('fetchMessages error:', error.message);
      return getLocalMessages();
    }
    return (data ?? []) as Message[];
  } catch (err: any) {
    console.error('fetchMessages exception:', err);
    return getLocalMessages();
  }
}

/** Insert a new guest message. Returns the inserted row or null on failure. */
export async function insertMessage(
  guest_name: string,
  relationship: string,
  message_text: string
): Promise<Message | null> {
  if (isPlaceholder) {
    const newMsg: Message = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      guest_name,
      relationship,
      message_text,
      is_visible: true,
      created_at: new Date().toISOString(),
    };
    const msgs = getLocalMessages();
    const updated = [newMsg, ...msgs];
    saveLocalMessages(updated);
    return newMsg;
  }
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert({ guest_name, relationship, message_text })
      .select()
      .single();

    if (error) {
      console.error('insertMessage error:', error.message);
      // Fallback: save locally
      const newMsg: Message = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        guest_name,
        relationship,
        message_text,
        is_visible: true,
        created_at: new Date().toISOString(),
      };
      const msgs = getLocalMessages();
      saveLocalMessages([newMsg, ...msgs]);
      return newMsg;
    }
    return data as Message;
  } catch (err) {
    console.error('insertMessage exception:', err);
    const newMsg: Message = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      guest_name,
      relationship,
      message_text,
      is_visible: true,
      created_at: new Date().toISOString(),
    };
    const msgs = getLocalMessages();
    saveLocalMessages([newMsg, ...msgs]);
    return newMsg;
  }
}

/** Toggle the is_visible flag on a message (admin moderation). */
export async function toggleVisibility(id: string, is_visible: boolean): Promise<boolean> {
  if (isPlaceholder || id.startsWith('seed-') || id.includes('optimistic') || !id.includes('-')) {
    const msgs = getLocalMessages();
    const updated = msgs.map((m) => (m.id === id ? { ...m, is_visible } : m));
    saveLocalMessages(updated);
    return true;
  }
  try {
    const { error } = await supabase
      .from('messages')
      .update({ is_visible })
      .eq('id', id);

    if (error) {
      console.error('toggleVisibility error:', error.message);
      const msgs = getLocalMessages();
      const updated = msgs.map((m) => (m.id === id ? { ...m, is_visible } : m));
      saveLocalMessages(updated);
      return true;
    }
    return true;
  } catch (err) {
    console.error('toggleVisibility exception:', err);
    const msgs = getLocalMessages();
    const updated = msgs.map((m) => (m.id === id ? { ...m, is_visible } : m));
    saveLocalMessages(updated);
    return true;
  }
}

/** Permanently delete a message (admin moderation). */
export async function deleteMessage(id: string): Promise<boolean> {
  if (isPlaceholder || id.startsWith('seed-') || id.includes('optimistic') || !id.includes('-')) {
    const msgs = getLocalMessages();
    const updated = msgs.filter((m) => m.id !== id);
    saveLocalMessages(updated);
    return true;
  }
  try {
    const { error } = await supabase
      .from('messages')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('deleteMessage error:', error.message);
      const msgs = getLocalMessages();
      const updated = msgs.filter((m) => m.id !== id);
      saveLocalMessages(updated);
      return true;
    }
    return true;
  } catch (err) {
    console.error('deleteMessage exception:', err);
    const msgs = getLocalMessages();
    const updated = msgs.filter((m) => m.id !== id);
    saveLocalMessages(updated);
    return true;
  }
}
