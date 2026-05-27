import { useState } from 'react';
import { 
  Calculator, 
  BookOpen, 
  Gamepad2, 
  ShoppingBag, 
  Volume2, 
  VolumeX,
  Coins,
  Sparkles,
  Award,
  Palette
} from 'lucide-react';
import { toggleSound, getSoundStatus, playSelect } from '../utils/audio';
import { Companion } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  coins: number;
  activeCompanion: Companion | null;
  currentTheme: string;
  onChangeTheme: (theme: string) => void;
}

export default function Header({ 
  activeTab, 
  setActiveTab, 
  coins, 
  activeCompanion,
  currentTheme,
  onChangeTheme
}: HeaderProps) {
  const [soundOn, setSoundOn] = useState(getSoundStatus());
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const handleToggleSound = () => {
    const nextState = toggleSound();
    setSoundOn(nextState);
    if (nextState) {
      playSelect();
    }
  };

  const themes = [
    { id: 'indigo', name: 'Indigo Academy', emoji: '🌌', swatchBg: 'bg-[#4f46e5]' },
    { id: 'emerald', name: 'Emerald Jungle', emoji: '🌴', swatchBg: 'bg-[#10b981]' },
    { id: 'lavender', name: 'Candy Lavender', emoji: '🍬', swatchBg: 'bg-[#8b5cf6]' },
    { id: 'sunset', name: 'Sunset Horizon', emoji: '🌅', swatchBg: 'bg-[#f97316]' },
    { id: 'cosmic', name: 'Cosmic Space', emoji: '🚀', swatchBg: 'bg-[#06b6d4]' },
  ];

  const menuItems = [
    { id: 'lessons', name: 'Learning', icon: BookOpen },
    { id: 'quiz', name: 'Quizzes', icon: Calculator },
    { id: 'games', name: 'Games', icon: Gamepad2 },
    { id: 'shop', name: 'Rewards', icon: ShoppingBag },
  ];

  return (
    <header className="w-full bg-theme-card border-b-2 border-theme-border sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* App Logo - Bold style */}
        <div 
          onClick={() => { playSelect(); setActiveTab('lessons'); }}
          className="flex items-center gap-3 cursor-pointer group"
          id="header-logo"
        >
          <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-amber-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-rose-500/35 transform group-hover:rotate-6 transition-transform duration-200 p-2.5">
            <div className="grid grid-cols-2 w-full h-full text-[15px] font-sans font-black leading-none select-none text-center justify-center items-center">
              <div className="flex items-center justify-center">+</div>
              <div className="flex items-center justify-center">-</div>
              <div className="flex items-center justify-center">×</div>
              <div className="flex items-center justify-center">÷</div>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-display uppercase tracking-wider text-theme-text flex items-center gap-1">
              Math <span className="text-primary">Academy</span>
            </h1>
            <p className="text-[10px] font-black uppercase tracking-widest text-theme-text-muted">Play, Learn & Rise!</p>
          </div>
        </div>

        {/* Navigation & Tabs - Bold custom design text links */}
        <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-6 md:gap-8">
          {menuItems.map((item) => {
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => {
                  playSelect();
                  setActiveTab(item.id);
                }}
                className={`text-sm font-black uppercase tracking-widest pb-1 transition-all duration-150 border-b-4 hover:text-primary text-center cursor-pointer ${
                  isSelected 
                    ? 'text-primary border-primary'
                    : 'text-theme-text-muted border-transparent hover:border-theme-border-strong'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* User Status (Active Companion, Coins, Audio, Theme) */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
          
          {/* Active Companion Tag */}
          {activeCompanion && (
            <div 
              className="flex items-center bg-theme-card px-3 py-1.5 rounded-full shadow-sm border border-theme-border font-bold"
              title={`${activeCompanion.name} is cheering for you!`}
              id="active-companion-badge"
            >
              <div className="flex flex-col items-end mr-2">
                <span className="text-[8px] font-black uppercase text-theme-text-muted leading-none">Buddy</span>
                <span className="text-xs font-black text-theme-text leading-none">{activeCompanion.name}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary-light border-2 border-theme-border-strong flex items-center justify-center text-lg shadow-xs select-none">
                {activeCompanion.emoji}
              </div>
            </div>
          )}

          {/* Coins Display - Styled nicely like Level widget */}
          <div 
            className="flex items-center bg-theme-card px-4 py-1.5 rounded-full shadow-sm border border-amber-200"
            id="coins-display"
          >
            <div className="flex flex-col items-end mr-2.5">
              <span className="text-[8px] font-black uppercase text-amber-500 leading-none">Coin Chest</span>
              <span className="text-sm font-black text-amber-600 leading-none">{coins} gold</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-amber-400 border border-amber-300 flex items-center justify-center text-md text-white font-black animate-pulse select-none">
              🪙
            </div>
          </div>

          {/* Theme Selector */}
          <div className="relative">
            <button
              onClick={() => { playSelect(); setThemeMenuOpen(!themeMenuOpen); }}
              className="p-2.5 rounded-xl border-2 border-theme-border text-theme-text-muted hover:text-primary hover:bg-primary-light transition-colors duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
              title="Change Theme"
              id="theme-select-toggle"
            >
              <Palette className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-black uppercase tracking-wider hidden sm:inline-block">Theme</span>
            </button>

            {themeMenuOpen && (
              <div 
                className="absolute right-0 mt-2 w-52 bg-theme-card border border-theme-border-strong rounded-xl shadow-lg z-50 p-2 space-y-1"
                id="theme-dropdown-menu"
              >
                <div className="px-3 py-1 text-[8px] font-black uppercase text-theme-text-muted tracking-widest border-b border-theme-border pb-1.5 mb-1">
                  Select Theme
                </div>
                {themes.map((t) => {
                  const isSelected = currentTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        playSelect();
                        onChangeTheme(t.id);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all text-left cursor-pointer ${
                        isSelected 
                          ? 'bg-primary text-white' 
                          : 'text-theme-text hover:bg-primary-light'
                      }`}
                      id={`theme-option-${t.id}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm leading-none">{t.emoji}</span>
                        <span>{t.name.split(' ')[0]}</span>
                      </div>
                      <div className="flex gap-1 items-center">
                        <div className={`w-3.5 h-3.5 rounded-full border border-slate-300/40 ${t.swatchBg}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sound Control */}
          <button
            onClick={handleToggleSound}
            className="p-2.5 rounded-xl border-2 border-theme-border text-theme-text-muted hover:text-primary hover:bg-primary-light transition-colors duration-150 cursor-pointer"
            title={soundOn ? 'Mute Sound' : 'Enable Sound'}
            id="toggle-sound-btn"
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
          </button>
        </div>

      </div>
    </header>
  );
}
