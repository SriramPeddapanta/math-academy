export type Difficulty = 'easy' | 'medium' | 'hard';

export type Operator = 'addition' | 'subtraction' | 'multiplication' | 'division';

export interface MathProblem {
  num1: number;
  num2: number;
  operator: Operator;
  question: string;
  answer: number;
  options: number[];
}

export interface QuizState {
  active: boolean;
  operator: Operator;
  difficulty: Difficulty;
  currentQuestionIndex: number;
  questions: MathProblem[];
  selectedAnswer: number | null;
  isAnswered: boolean;
  score: number;
  consecutiveCorrect: number;
  coinsEarned: number;
  timeRemaining: number;
  completed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  color: string; // Tailwind color class
  unlockedAt?: string;
}

export interface Companion {
  id: string;
  name: string;
  species: string;
  description: string;
  cost: number;
  emoji: string;
  avatarColor: string;
  message: string;
}

export interface UserStats {
  coins: number;
  totalScore: number;
  unlockedBadges: string[]; // Badge IDs
  adoptedComcompanions: string[]; // Companion IDs
  activeCompanionId: string | null;
  quizHighScores: Record<string, number>; // key: `${operator}-${difficulty}` -> highest percentage
  gameHighScores: {
    balloonPop: number;
    speedDash: number;
  };
  completedLessons: string[]; // keys like 'addition', 'subtraction'
  theme?: string;
}
