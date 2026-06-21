import React from 'react';
import { motion } from 'framer-motion';

export interface Message {
  id: string;
  guest_name: string;
  relationship: string;
  message_text: string;
  created_at: string;
  is_visible: boolean;
}

interface MessageCardProps {
  message: Message;
  index: number;
}

// Map database-level relationship keys to display labels matching the design mockup exactly.
const relationshipLabels: Record<string, string> = {
  waalid: 'WAALID',
  walaal: 'WALAL',
  saaxiib: 'SAAXIIB',
  xiriir: 'XIRIIR',
  macallin: 'MACALLIN',
  jaar: 'JAAR',
};

export const MessageCard: React.FC<MessageCardProps> = ({ message, index }) => {
  const displayRelationship = relationshipLabels[message.relationship.toLowerCase()] || message.relationship.toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.16, 1, 0.3, 1],
        delay: Math.min(index * 0.08, 0.8),
      }}
      className="masonry-item w-full bg-white border border-gold/20 rounded-xl p-6 md:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_40px_rgba(197,168,128,0.12)] border-t-2 border-t-gold/40 hover:border-gold/50 transition-all duration-300 mb-6 flex flex-col justify-between"
    >
      {/* Message Quote Text */}
      <blockquote className="text-stone-800 font-serif italic text-base md:text-lg leading-relaxed mb-6 select-text text-left">
        "{message.message_text}"
      </blockquote>

      {/* Elegant Separator Line */}
      <div className="w-full border-t border-gold/20 my-4" />

      {/* Guest Name & Relationship Badge */}
      <div className="flex items-center justify-between gap-4 mt-2">
        <cite className="font-serif not-italic text-burgundy font-bold text-base md:text-lg tracking-wide text-left truncate">
          {message.guest_name}
        </cite>

        <span className="shrink-0 bg-gold/10 border border-gold/40 text-burgundy text-[10px] md:text-xs font-sans font-bold tracking-widest uppercase py-1 px-3 rounded-full select-none">
          {displayRelationship}
        </span>
      </div>
    </motion.div>
  );
};
