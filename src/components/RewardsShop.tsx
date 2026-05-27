import { motion } from 'motion/react';
import { 
  Award, 
  ShoppingBag, 
  Check, 
  Coins, 
  Trophy, 
  Sparkles, 
  Heart 
} from 'lucide-react';
import { playSelect, playCoin, playLevelUp, playIncorrect } from '../utils/audio';
import { Badge, Companion } from '../types';

interface RewardsShopProps {
  coins: number;
  unlockedBadgeIds: string[];
  adoptedCompanionIds: string[];
  activeCompanionId: string | null;
  onAdoptCompanion: (companionId: string, cost: number) => void;
  onSetActiveCompanion: (companionId: string) => void;
}

export const BADGES_LIST: Badge[] = [
  { id: 'apprentice', name: 'Math Explorer', description: 'Began the epic math journey!', icon: 'Calendar', rarity: 'Common', color: 'bg-indigo-600 border-indigo-700 text-indigo-50' },
  { id: 'addition-ace', name: 'Addition Astronaut', description: 'Scored 100% on any addition quiz or lesson!', icon: 'Sparkles', rarity: 'Rare', color: 'bg-amber-500 border-amber-600 text-amber-50' },
  { id: 'subtraction-sage', name: 'Subtraction Centurion', description: 'Scored 100% on any subtraction challenge!', icon: 'Award', rarity: 'Rare', color: 'bg-sky-500 border-sky-650 text-sky-50' },
  { id: 'multiplication-master', name: 'Multiplication Monarch', description: 'Defeated the multiplication wizard tables!', icon: 'Award', rarity: 'Epic', color: 'bg-purple-600 border-purple-700 text-purple-50' },
  { id: 'division-deity', name: 'Division Detective', description: 'Cracked the division code with expert precision!', icon: 'Trophy', rarity: 'Epic', color: 'bg-rose-600 border-rose-700 text-rose-50' },
  { id: 'balloon-legend', name: 'Balloon Pop Star', description: 'Reached a score of 50+ in Balloon Pop!', icon: 'Sparkles', rarity: 'Legendary', color: 'bg-pink-600 border-pink-700 text-pink-50' },
  { id: 'ninja-dash', name: 'Ninja Speed Solver', description: 'Reached a score of 40+ in Speed Dash Statement run!', icon: 'Award', rarity: 'Legendary', color: 'bg-emerald-600 border-emerald-700 text-emerald-50' }
];

export const COMPANIONS_LIST: Companion[] = [
  { id: 'pip', name: 'Pip the Penguin', species: 'Penguin', cost: 30, emoji: '🐧', avatarColor: 'bg-sky-50 border-sky-150 text-sky-700', description: 'Loves cold slushy drinks and long math equations!', message: 'Waddle we calculate today?' },
  { id: 'hoppy', name: 'Hoppy Rabbit', species: 'Bunny', cost: 60, emoji: '🐰', avatarColor: 'bg-emerald-50 border-emerald-150 text-emerald-700', description: 'Can leap over high-score barriers like a professional!', message: 'Let\'s hop over divisions!' },
  { id: 'luna', name: 'Luna the Wise Owl', species: 'Owl', cost: 100, emoji: '🦉', avatarColor: 'bg-purple-50 border-purple-150 text-purple-700', description: 'Has stayed awake for 100 nights calculating geometry stars.', message: 'Whooo\'s ready for math wizardry?' },
  { id: 'rex', name: 'Rex the Mathosaur', species: 'Dino', cost: 150, emoji: '🦖', avatarColor: 'bg-rose-50 border-rose-150 text-rose-700', description: 'Tiny hands but huge brain calculator capability!', message: 'ROAR! Let\'s crunch numbers!' },
  { id: 'blaze', name: 'Blaze the Dragon', species: 'Dragon', cost: 250, emoji: '🐲', avatarColor: 'bg-amber-50 border-amber-150 text-amber-700', description: 'Streaks trigger real fireballs of mathematical logic!', message: 'My high-scores are smokin\' hot!' }
];

export default function RewardsShop({ 
  coins, 
  unlockedBadgeIds, 
  adoptedCompanionIds, 
  activeCompanionId,
  onAdoptCompanion,
  onSetActiveCompanion
}: RewardsShopProps) {

  const handleAdopt = (companion: Companion) => {
    if (coins >= companion.cost && !adoptedCompanionIds.includes(companion.id)) {
      onAdoptCompanion(companion.id, companion.cost);
    } else {
      playIncorrect();
    }
  };

  const handleSetCompanion = (companionId: string) => {
    playSelect();
    onSetActiveCompanion(companionId);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-12" id="rewards-shop-container">
      
      {/* Banner */}
      <div className="bg-white border-2 border-slate-205 p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="w-14 h-14 bg-indigo-600 rounded-none flex items-center justify-center text-white font-black text-2xl shadow-sm border border-indigo-700">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-3xl font-display uppercase tracking-wide text-indigo-950">The Guild Rewards Shop!</h2>
            <p className="text-xs font-black uppercase tracking-wider text-slate-400 mt-1">Spend your math Coins here to adopt companions or view your earned Academy Badges!</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-6 py-3 rounded-none text-xl font-display text-amber-600">
          <Coins className="w-5 h-5 fill-amber-400 text-amber-500 animate-spin" />
          <span>{coins} COINS</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* COMPANION MARKETPLACE */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-650" /> Adopt a Pet Study Partner
          </h3>

          <div className="flex flex-col gap-4">
            {COMPANIONS_LIST.map((comp) => {
              const isAdopted = adoptedCompanionIds.includes(comp.id);
              const isActive = activeCompanionId === comp.id;
              const canAfford = coins >= comp.cost;

              return (
                <div 
                  key={comp.id}
                  className={`bg-white border p-6 flex items-center gap-4 transition-all ${
                    isActive 
                      ? 'border-2 border-indigo-650'
                      : 'border-slate-200'
                  }`}
                  id={`companion-${comp.id}`}
                >
                  {/* Emoji Avatar */}
                  <div className={`p-4 rounded-none text-3xl flex items-center justify-center ${comp.avatarColor} w-16 h-16 border`}>
                    {comp.emoji}
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-md font-display uppercase tracking-wide text-indigo-950">{comp.name}</h4>
                      <span className="text-[9px] bg-slate-100 text-slate-500 font-black px-2 py-0.5 rounded-none uppercase tracking-widest">
                        {comp.species}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed font-bold text-slate-400">
                      {comp.description}
                    </p>
                    <p className="text-[11px] font-black uppercase tracking-wider text-indigo-500 italic">
                      "{comp.message}"
                    </p>
                  </div>

                  {/* Purchase/Select Trigger */}
                  <div>
                    {!isAdopted ? (
                      <button
                        onClick={() => handleAdopt(comp)}
                        disabled={!canAfford}
                        className={`flex items-center justify-center gap-1 px-4 py-2.5 font-black uppercase tracking-wider text-[10px] transition cursor-pointer ${
                          canAfford 
                            ? 'bg-amber-400 hover:bg-amber-500 text-indigo-950 border border-amber-500 shadow-sm'
                            : 'bg-stone-50 border border-slate-150 text-stone-300 cursor-not-allowed'
                        }`}
                        id={`adopt-btn-${comp.id}`}
                      >
                        <Coins className="w-3.5 h-3.5 fill-amber-300" />
                        <span>{comp.cost}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSetCompanion(comp.id)}
                        className={`px-4 py-2.5 font-black uppercase tracking-widest text-[10px] transition cursor-pointer ${
                          isActive 
                            ? 'bg-emerald-50 text-emerald-800 border-2 border-emerald-300'
                            : 'bg-indigo-55 text-indigo-700 hover:bg-indigo-100 border border-indigo-305'
                        }`}
                        id={`select-companion-btn-${comp.id}`}
                      >
                        {isActive ? 'Active buddy' : 'Set active'}
                      </button>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* ACADEMY BADGES CABINET */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" /> Your Badges Cabinet
          </h3>

          <div className="bg-slate-50 border border-slate-200 p-6 grid grid-cols-2 gap-4 h-max">
            {BADGES_LIST.map((badge) => {
              const isUnlocked = unlockedBadgeIds.includes(badge.id);
              
              return (
                <div 
                  key={badge.id}
                  className={`p-4 border text-center space-y-3 flex flex-col justify-between transition-all duration-300 ${
                    isUnlocked 
                      ? 'bg-white border-yellow-405 shadow-sm scale-[1.01]' 
                      : 'bg-stone-50 border-dashed border-slate-200 opacity-50'
                  }`}
                  id={`badge-${badge.id}`}
                  title={isUnlocked ? 'Unlocked badge' : 'Locked badge'}
                >
                  <div className="space-y-3 flex flex-col items-center">
                    {/* Badge Icon */}
                    <div className={`p-3 rounded-none text-white shadow-xs border ${isUnlocked ? badge.color : 'bg-slate-200 border-slate-300 text-slate-400'}`}>
                      <Award className="w-6 h-6" />
                    </div>

                    <div>
                      <h4 className="text-xs font-display uppercase tracking-wide text-indigo-950 block leading-tight">{badge.name}</h4>
                      <p className="text-[10px] uppercase font-black text-slate-400 block tracking-normal mt-1 leading-relaxed">
                        {badge.description}
                      </p>
                    </div>
                  </div>

                  <div>
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 justify-center px-2 py-0.5 bg-emerald-50 border border-emerald-300 text-emerald-850 rounded-none text-[8px] font-black uppercase tracking-widest block mx-auto">
                        ✓ Secured
                      </span>
                    ) : (
                      <span className="text-[8px] font-black uppercase tracking-widest text-slate-400 block">
                        Locked
                      </span>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
