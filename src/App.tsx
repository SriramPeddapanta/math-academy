import { useState, useEffect } from 'react';
import Header from './components/Header';
import LessonsHub from './components/LessonsHub';
import QuizSection from './components/QuizSection';
import GamesHub from './components/GamesHub';
import RewardsShop, { COMPANIONS_LIST } from './components/RewardsShop';
import { UserStats, Companion, Operator, Difficulty } from './types';
import { playLevelUp, playCoin, playSelect } from './utils/audio';

const STORAGE_KEY = 'math_academy_scholar_profile_v2';

const defaultStats: UserStats = {
  coins: 15, // Head-start coins to get kids playing
  totalScore: 0,
  unlockedBadges: ['apprentice'], // Begins with Explorer apprentice badge
  adoptedComcompanions: [],
  activeCompanionId: null,
  quizHighScores: {},
  gameHighScores: {
    balloonPop: 0,
    speedDash: 0
  },
  completedLessons: []
};

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('lessons');
  const [stats, setStats] = useState<UserStats>(defaultStats);

  // Load stats from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setStats({
          ...defaultStats,
          ...parsed
        });
      }
    } catch (e) {
      console.warn("Couldn't restore math save profile, fallback default stats.", e);
    }
  }, []);

  // Save stats helper
  const saveStats = (updated: UserStats) => {
    setStats(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to write scholar save file.", e);
    }
  };

  // Helper to get active companion info
  const activeCompanion: Companion | null = 
    COMPANIONS_LIST.find(c => c.id === stats.activeCompanionId) || null;

  // State mutation - completing a visual lesson
  const handleCompleteLesson = (lessonId: string) => {
    if (stats.completedLessons.includes(lessonId)) return;

    const nextCompleted = [...stats.completedLessons, lessonId];
    let nextBadges = [...stats.unlockedBadges];
    let addedCoins = 20; // 20 reward coins!

    // Check specific visual completion reward qualification
    if (lessonId === 'addition' && !nextBadges.includes('addition-ace')) {
      nextBadges.push('addition-ace');
    } else if (lessonId === 'subtraction' && !nextBadges.includes('subtraction-sage')) {
      nextBadges.push('subtraction-sage');
    } else if (lessonId === 'multiplication' && !nextBadges.includes('multiplication-master')) {
      nextBadges.push('multiplication-master');
    } else if (lessonId === 'division' && !nextBadges.includes('division-deity')) {
      nextBadges.push('division-deity');
    }

    const updated: UserStats = {
      ...stats,
      coins: stats.coins + addedCoins,
      completedLessons: nextCompleted,
      unlockedBadges: nextBadges
    };

    saveStats(updated);
  };

  // State mutation - completing quiz
  const handleSaveQuizResult = (
    operator: Operator, 
    difficulty: Difficulty, 
    percentScore: number, 
    coinsEarned: number
  ) => {
    const key = `${operator}-${difficulty}`;
    const previousHighScore = stats.quizHighScores[key] || 0;
    
    // Compute next quiz high score index values
    const nextHighScores = {
      ...stats.quizHighScores,
      [key]: Math.max(previousHighScore, percentScore)
    };

    let nextBadges = [...stats.unlockedBadges];

    // Badge qualifiers checks: perfect score triggers astronaut/sage badges
    if (percentScore === 100) {
      if (operator === 'addition' && !nextBadges.includes('addition-ace')) {
        nextBadges.push('addition-ace');
      } else if (operator === 'subtraction' && !nextBadges.includes('subtraction-sage')) {
        nextBadges.push('subtraction-sage');
      } else if (operator === 'multiplication' && !nextBadges.includes('multiplication-master')) {
        nextBadges.push('multiplication-master');
      } else if (operator === 'division' && !nextBadges.includes('division-deity')) {
        nextBadges.push('division-deity');
      }
    }

    const updated: UserStats = {
      ...stats,
      coins: stats.coins + coinsEarned,
      quizHighScores: nextHighScores,
      unlockedBadges: nextBadges
    };

    saveStats(updated);
  };

  // State mutation - completing mini game score
  const handleSaveGameScore = (gameType: 'balloonPop' | 'speedDash', score: number, coinsEarned: number) => {
    const previousGameHighScore = stats.gameHighScores[gameType] || 0;
    const nextGameHighScores = {
      ...stats.gameHighScores,
      [gameType]: Math.max(previousGameHighScore, score)
    };

    let nextBadges = [...stats.unlockedBadges];

    // Check game target record triggers
    if (gameType === 'balloonPop' && score >= 50 && !nextBadges.includes('balloon-legend')) {
      nextBadges.push('balloon-legend');
    } else if (gameType === 'speedDash' && score >= 40 && !nextBadges.includes('ninja-dash')) {
      nextBadges.push('ninja-dash');
    }

    const updated: UserStats = {
      ...stats,
      coins: stats.coins + coinsEarned,
      gameHighScores: nextGameHighScores,
      unlockedBadges: nextBadges
    };

    saveStats(updated);
  };

  // State mutation - buying pet companion
  const handleAdoptCompanion = (companionId: string, cost: number) => {
    if (stats.coins < cost) return;

    playLevelUp();
    const updated: UserStats = {
      ...stats,
      coins: stats.coins - cost,
      adoptedComcompanions: [...stats.adoptedComcompanions, companionId],
      activeCompanionId: companionId // Auto activate purchased companion
    };

    saveStats(updated);
  };

  // State mutation - setting active companion
  const handleSetActiveCompanion = (companionId: string) => {
    const updated: UserStats = {
      ...stats,
      activeCompanionId: companionId
    };
    saveStats(updated);
  };

  // Active theme preference
  const currentTheme = stats.theme || 'indigo';

  const handleSetTheme = (newTheme: string) => {
    const updated: UserStats = {
      ...stats,
      theme: newTheme
    };
    saveStats(updated);
  };

  // Synchronize CSS theme classes with the main HTML root so variables flow correctly everywhere
  useEffect(() => {
    const root = document.documentElement;
    const themes = ['theme-indigo', 'theme-emerald', 'theme-lavender', 'theme-sunset', 'theme-cosmic'];
    themes.forEach((t) => root.classList.remove(t));
    root.classList.add(`theme-${currentTheme}`);
  }, [currentTheme]);

  // Get current active mate's custom encouragement message based on current page
  const getCompanionSpeechBubble = () => {
    if (!activeCompanion) return '';
    switch (activeTab) {
      case 'lessons':
        return `Wunderbar! Let's explore these visual toys. Interactive shapes are amazing! 🍎🎈`;
      case 'quiz':
        return `Ready to test our scholar training, wizard companion? You are doing spectacular! ⚡️💎`;
      case 'games':
        return `Speed computation! Let's hit the sky high scores and secure that gold! 🎈🤸`;
      case 'shop':
        return `Who else should we recruit and adopt to join our math scholar guild? 🦉🦖`;
      default:
        return activeCompanion.message;
    }
  };

  return (
    <div className={`theme-${currentTheme} min-h-screen bg-theme-bg flex flex-col text-theme-text selection:bg-yellow-200 selection:text-primary-dark font-sans transition-colors duration-300`}>
      
      {/* Site Header */}
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        coins={stats.coins}
        activeCompanion={activeCompanion}
        currentTheme={currentTheme}
        onChangeTheme={handleSetTheme}
      />

      {/* Main Educational Dashboard Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto pb-16 pt-8">
        
        {/* Dynamic Study Companion speech bubble banner */}
        {activeCompanion && (
          <div className="mx-6 mb-6" id="study-partner-bubble">
            <div className="relative bg-theme-card border border-theme-border text-theme-text p-6 rounded-none flex items-center gap-4 shadow-xs">
              <span className="text-4xl filter drop-shadow-xs animate-pulse select-none">
                {activeCompanion.emoji}
              </span>
              <div className="text-sm">
                <strong className="text-xs font-black uppercase tracking-widest block text-primary mb-0.5">{activeCompanion.name}:</strong>
                <span className="font-bold text-theme-text-muted">{getCompanionSpeechBubble()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Content routing panels */}
        <div id="content-routing-panel">
          {activeTab === 'lessons' && (
            <LessonsHub 
              completedLessons={stats.completedLessons} 
              onCompleteLesson={handleCompleteLesson} 
            />
          )}

          {activeTab === 'quiz' && (
            <QuizSection 
              quizHighScores={stats.quizHighScores} 
              onSaveQuizResult={handleSaveQuizResult} 
            />
          )}

          {activeTab === 'games' && (
            <GamesHub 
              balloonHighScore={stats.gameHighScores.balloonPop} 
              speedDashHighScore={stats.gameHighScores.speedDash} 
              onSaveGameScore={handleSaveGameScore} 
            />
          )}

          {activeTab === 'shop' && (
            <RewardsShop 
              coins={stats.coins} 
              unlockedBadgeIds={stats.unlockedBadges} 
              adoptedCompanionIds={stats.adoptedComcompanions} 
              activeCompanionId={stats.activeCompanionId} 
              onAdoptCompanion={handleAdoptCompanion} 
              onSetActiveCompanion={handleSetActiveCompanion} 
            />
          )}
        </div>

      </main>

      {/* Humble educational status footer */}
      <footer className="py-8 border-t border-theme-border bg-theme-card text-center text-[10px] font-black uppercase tracking-widest text-theme-text-muted transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Math Academy • Addition, Subtraction, Multiplication & Division</p>
          <div className="flex items-center gap-6 text-theme-text-muted">
            <span>🏆 Badges: {stats.unlockedBadges.length}</span>
            <span>⭐ Lessons completed: {stats.completedLessons.length}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
