import React from 'react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const tabs = ['GALLERY', 'STORY', 'REGISTRY'];

  return (
    <header className="pt-12 pb-8 text-center bg-ivory">
      {/* Decorative Gold Sparkles and Title */}
      <div className="flex items-center justify-center gap-4 mb-2 select-none">
        {/* Left Sparkle */}
        <svg className="w-5 h-5 text-gold animate-pulse" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0c.25 4.5 3.75 8 8.25 8.25-4.5.25-8 3.75-8.25 8.25-.25-4.5-3.75-8-8.25-8.25 4.5-.25 8-3.75 8.25-8.25z" />
        </svg>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-burgundy tracking-wide">
          Hambalyo
        </h1>

        {/* Right Sparkle */}
        <svg className="w-5 h-5 text-gold animate-pulse" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0c.25 4.5 3.75 8 8.25 8.25-4.5.25-8 3.75-8.25 8.25-.25-4.5-3.75-8-8.25-8.25 4.5-.25 8-3.75 8.25-8.25z" />
        </svg>
      </div>

      {/* Subtitle */}
      <p className="text-stone-600 font-serif italic text-sm md:text-base tracking-wide mb-8">
        Leave a message for the happy couple
      </p>

      {/* Tab Navigation */}
      <nav className="flex justify-center border-b border-stone-200 max-w-lg mx-auto">
        <div className="flex gap-12">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-xs md:text-sm font-sans font-bold tracking-widest transition-all duration-300 relative ${
                  isActive ? 'text-burgundy' : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                {tab}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-burgundy rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
