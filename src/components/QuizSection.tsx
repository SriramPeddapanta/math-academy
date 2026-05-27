import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ChevronRight, 
  Clock, 
  Coins, 
  Sparkles,
  Zap,
  Star
} from 'lucide-react';
import { generateQuizSet } from '../utils/mathGenerator';
import { playSelect, playCorrect, playIncorrect, playLevelUp } from '../utils/audio';
import { Operator, Difficulty, MathProblem, QuizState } from '../types';

interface QuizSectionProps {
  quizHighScores: Record<string, number>;
  onSaveQuizResult: (operator: Operator, difficulty: Difficulty, percentScore: number, coinsEarned: number) => void;
}

export default function QuizSection({ quizHighScores, onSaveQuizResult }: QuizSectionProps) {
  // Config Settings States
  const [operator, setOperator] = useState<Operator>('addition');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [quizActive, setQuizActive] = useState(false);

  // Active Quiz State
  const [quiz, setQuiz] = useState<QuizState>({
    active: false,
    operator: 'addition',
    difficulty: 'easy',
    currentQuestionIndex: 0,
    questions: [],
    selectedAnswer: null,
    isAnswered: false,
    score: 0,
    consecutiveCorrect: 0,
    coinsEarned: 0,
    timeRemaining: 20,
    completed: false
  });

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // High Score key helper
  const hsKey = `${operator}-${difficulty}`;
  const currentHighScore = quizHighScores[hsKey] || 0;

  // Handle Quiz Start
  const startQuiz = () => {
    playLevelUp();
    const questions = generateQuizSet(operator, difficulty, 10);
    setQuiz({
      active: true,
      operator,
      difficulty,
      currentQuestionIndex: 0,
      questions,
      selectedAnswer: null,
      isAnswered: false,
      score: 0,
      consecutiveCorrect: 0,
      coinsEarned: 0,
      timeRemaining: 20,
      completed: false
    });
    setQuizActive(true);
  };

  // Timer Tick implementation
  useEffect(() => {
    if (quiz.active && !quiz.isAnswered && !quiz.completed) {
      timerRef.current = setInterval(() => {
        setQuiz((prev) => {
          if (prev.timeRemaining <= 1) {
            clearInterval(timerRef.current!);
            // Handle timeout (forces as incorrect)
            playIncorrect();
            return {
              ...prev,
              timeRemaining: 0,
              selectedAnswer: -999, // dummy value meaning none
              isAnswered: true,
              consecutiveCorrect: 0
            };
          }
          return {
            ...prev,
            timeRemaining: prev.timeRemaining - 1
          };
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quiz.active, quiz.currentQuestionIndex, quiz.isAnswered, quiz.completed]);

  // Handle picking an answer
  const handleAnswerSelect = (optionValue: number) => {
    if (quiz.isAnswered) return;

    if (timerRef.current) clearInterval(timerRef.current);

    const currentProblem = quiz.questions[quiz.currentQuestionIndex];
    const isCorrect = optionValue === currentProblem.answer;

    let rewardCoins = 0;
    let nextConsecutive = 0;

    if (isCorrect) {
      playCorrect();
      nextConsecutive = quiz.consecutiveCorrect + 1;
      // 5 Base Coins + Streak Bonus (extra 2 coins for every streak greater than 3!)
      rewardCoins = 5 + (nextConsecutive >= 3 ? 3 : 0);
    } else {
      playIncorrect();
    }

    setQuiz((prev) => ({
      ...prev,
      selectedAnswer: optionValue,
      isAnswered: true,
      score: isCorrect ? prev.score + 1 : prev.score,
      consecutiveCorrect: nextConsecutive,
      coinsEarned: prev.coinsEarned + rewardCoins
    }));
  };

  // Skip or Next Question
  const handleNextQuestion = () => {
    playSelect();
    const nextIndex = quiz.currentQuestionIndex + 1;
    const isFinished = nextIndex >= quiz.questions.length;

    if (isFinished) {
      // Quiz complete! Calculate perfection bonus
      let finalCoins = quiz.coinsEarned;
      const calculatedPercentage = Math.round((quiz.score / quiz.questions.length) * 105);
      const capPercent = Math.min(100, calculatedPercentage);
      
      const realPercentage = Math.round((quiz.score / quiz.questions.length) * 100);
      
      // Bonus of 25 coins for getting a perfect score!
      if (realPercentage === 100) {
        finalCoins += 25;
      } else if (realPercentage >= 80) {
        finalCoins += 10;
      }

      setQuiz((prev) => ({
        ...prev,
        coinsEarned: finalCoins,
        completed: true
      }));

      // Report to parent state to save highscores, coins, and maybe unlock badges
      onSaveQuizResult(quiz.operator, quiz.difficulty, realPercentage, finalCoins);
    } else {
      // Go to next
      setQuiz((prev) => ({
        ...prev,
        currentQuestionIndex: nextIndex,
        selectedAnswer: null,
        isAnswered: false,
        timeRemaining: 20
      }));
    }
  };

  const handleReset = () => {
    playSelect();
    setQuizActive(false);
    setQuiz({
      active: false,
      operator: 'addition',
      difficulty: 'easy',
      currentQuestionIndex: 0,
      questions: [],
      selectedAnswer: null,
      isAnswered: false,
      score: 0,
      consecutiveCorrect: 0,
      coinsEarned: 0,
      timeRemaining: 20,
      completed: false
    });
  };

  // Dynamic visual layout colors
  const activeOperatorInfo = {
    addition: { label: 'Addition', textCode: 'text-amber-500', bg: 'bg-amber-50' },
    subtraction: { label: 'Subtraction', textCode: 'text-sky-500', bg: 'bg-sky-50' },
    multiplication: { label: 'Multiplication', textCode: 'text-purple-500', bg: 'bg-purple-50' },
    division: { label: 'Division', textCode: 'text-rose-500', bg: 'bg-rose-50' }
  }[operator];

  return (
    <div className="max-w-5xl mx-auto px-6 py-8" id="quiz-section-container">
      
      {!quizActive ? (
        /* MENU SELECTION SCREEN - Styled styled according to Bold TypographyTheme */
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white border border-slate-200 p-8 md:p-10 shadow-sm space-y-10"
        >
          {/* Header */}
          <div className="text-center space-y-3">
            <h2 className="text-4xl font-display uppercase tracking-wide text-indigo-950">Super Math Quizzes!</h2>
            <p className="text-xs text-indigo-900/60 font-black uppercase tracking-wider max-w-lg mx-auto">
              Choose your favorite operation and difficulty. Answer all 10 questions to claim awesome badges and bonus coins!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Subject Selector */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-indigo-600" /> Choose Subject
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'addition', label: 'Addition (+)', emoji: '🍎', color: 'border-amber-300 bg-amber-50/20' },
                  { id: 'subtraction', label: 'Subtraction (-)', emoji: '🎈', color: 'border-sky-300 bg-sky-50/20' },
                  { id: 'multiplication', label: 'Multiplication (×)', emoji: '⭐️', color: 'border-purple-300 bg-purple-50/20' },
                  { id: 'division', label: 'Division (÷)', emoji: '🍬', color: 'border-rose-300 bg-rose-50/20' }
                ].map((item) => (
                  <button
                    key={item.id}
                    id={`quiz-operator-${item.id}`}
                    onClick={() => { playSelect(); setOperator(item.id as Operator); }}
                    className={`p-5 border-2 text-center transition-all flex flex-col items-center gap-2 cursor-pointer ${
                      operator === item.id 
                        ? 'border-indigo-600 bg-indigo-50/50 scale-[1.02] shadow-xs'
                        : `border-slate-200 bg-white hover:bg-slate-50 text-indigo-950`
                    }`}
                  >
                    <span className="text-3xl">{item.emoji}</span>
                    <span className="text-xs font-display uppercase tracking-wide">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selector */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-indigo-950 uppercase tracking-widest flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-600" /> Choose Difficulty
              </h3>
              <div className="flex flex-col gap-4">
                {[
                  { id: 'easy', label: 'Easy Peasy', desc: 'Single digit numbers, perfect for starting out! 😄', color: 'border-emerald-300 text-emerald-800' },
                  { id: 'medium', label: 'Brain Builder', desc: 'Double digit levels, adding some challenge! 🧠', color: 'border-amber-300 text-amber-800' },
                  { id: 'hard', label: 'Math Wizardry', desc: 'Large figures, for ultimate math master wizards! ⚡️', color: 'border-rose-300 text-rose-800' }
                ].map((lvl) => (
                  <button
                    key={lvl.id}
                    id={`quiz-difficulty-${lvl.id}`}
                    onClick={() => { playSelect(); setDifficulty(lvl.id as Difficulty); }}
                    className={`p-4 border-2 text-left transition-all flex items-start gap-4 cursor-pointer ${
                      difficulty === lvl.id 
                        ? 'border-indigo-600 bg-indigo-50/30 scale-[1.01]'
                        : `border-slate-200 bg-white hover:bg-slate-50`
                    }`}
                  >
                    <div>
                      <span className="text-sm font-display uppercase tracking-wide block text-indigo-950">{lvl.label}</span>
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mt-1">{lvl.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Score & Action footer */}
          <div className="border-t border-slate-250 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">Current High Score for this mode:</span>
              <span className="text-xl font-display uppercase tracking-wide text-indigo-950">{currentHighScore}% ACCURACY</span>
            </div>

            <button
              id="start-quiz-btn"
              onClick={startQuiz}
              className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-sm border-2 border-indigo-800 shadow-md transition-all cursor-pointer"
            >
              Start Game Quiz! 🚀
            </button>
          </div>

        </motion.div>
      ) : (
        /* ACTIVE QUIZ GAME SCREEN */
        <div className="space-y-6">
          
          {/* Quiz Stats Banner */}
          <div className="grid grid-cols-3 gap-4 bg-white border border-slate-200 p-6 shadow-sm">
            {/* Question Progress */}
            <div className="text-center space-y-1 border-r border-slate-200">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Question</span>
              <p className="text-2xl font-display text-indigo-950 uppercase">
                {quiz.currentQuestionIndex + 1} <span className="text-slate-300">/</span> {quiz.questions.length}
              </p>
            </div>
            {/* Countdown Timer */}
            <div className="text-center space-y-1 border-r border-slate-200">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5 text-rose-500" /> Time Left
              </span>
              <p className={`text-2xl font-display uppercase ${quiz.timeRemaining <= 5 ? 'text-rose-600 animate-pulse' : 'text-indigo-950'}`}>
                {quiz.timeRemaining}s
              </p>
            </div>
            {/* Coins Earned */}
            <div className="text-center space-y-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-500" /> Reward Coins
              </span>
              <p className="text-2xl font-display text-amber-500 uppercase">
                +{quiz.coinsEarned}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 h-4 border border-slate-200">
            <div 
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${((quiz.currentQuestionIndex) / quiz.questions.length) * 100}%` }}
            />
          </div>

          <AnimatePresence mode="wait">
            {!quiz.completed ? (
              /* ACTIVE QUESTION PAGE */
              <motion.div
                key={`q-${quiz.currentQuestionIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white border border-slate-200 p-8 md:p-10 shadow-sm space-y-8"
              >
                
                {/* Streak celebration */}
                {quiz.consecutiveCorrect >= 3 && !quiz.isAnswered && (
                  <div className="flex justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-50 text-amber-700 text-[10px] font-black uppercase tracking-widest border border-amber-250 animate-bounce">
                      <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {quiz.consecutiveCorrect} STREAK COMBO! (Bonus unleashed!)
                    </span>
                  </div>
                )}

                {/* Equation Board */}
                <div className="text-center py-6 border-b border-slate-200">
                  <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest block bg-slate-50 w-max mx-auto px-4 py-1 border border-slate-200">
                    {operator} • {difficulty}
                  </span>
                  <p 
                    className="text-6xl md:text-7xl font-display tracking-wide text-indigo-950 mt-6 select-all"
                    id={`active-quiz-equation`}
                  >
                    {quiz.questions[quiz.currentQuestionIndex]?.question}
                  </p>
                </div>

                {/* Multiple Choices */}
                <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto">
                  {quiz.questions[quiz.currentQuestionIndex]?.options.map((option, idx) => {
                    const isSelected = quiz.selectedAnswer === option;
                    const isCorrectAnswer = option === quiz.questions[quiz.currentQuestionIndex].answer;
                    
                    let btnStyle = 'border-slate-200 bg-white hover:bg-slate-50 text-indigo-950';
                    
                    if (quiz.isAnswered) {
                      if (isCorrectAnswer) {
                        btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 scale-[1.03] shadow-xs';
                      } else if (isSelected) {
                        btnStyle = 'border-rose-600 bg-rose-50 text-rose-950';
                      } else {
                        btnStyle = 'border-slate-100 bg-slate-50/50 opacity-40 text-slate-300';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        id={`quiz-option-${idx}`}
                        disabled={quiz.isAnswered}
                        onClick={() => handleAnswerSelect(option)}
                        className={`p-6 border-2 text-center font-display text-2xl tracking-widest transition-all uppercase cursor-pointer flex items-center justify-center gap-2 ${btnStyle}`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback & Proceed Action bar */}
                {quiz.isAnswered && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 pt-8 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {quiz.selectedAnswer === quiz.questions[quiz.currentQuestionIndex].answer ? (
                        <div className="w-12 h-12 bg-emerald-100 border border-emerald-300 text-emerald-800 flex items-center justify-center">
                          ✓
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-rose-100 border border-rose-300 text-rose-800 flex items-center justify-center">
                          ✗
                        </div>
                      )}
                      <div>
                        <h4 className="text-lg font-display uppercase tracking-wide text-indigo-950">
                          {quiz.selectedAnswer === quiz.questions[quiz.currentQuestionIndex].answer 
                            ? 'Excellent! Correct!' 
                            : 'Let\'s learn together.'}
                        </h4>
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">
                          {quiz.selectedAnswer === quiz.questions[quiz.currentQuestionIndex].answer 
                            ? `Combo score multiplier active! Streak: ${quiz.consecutiveCorrect}`
                            : `The correct answer was: ${quiz.questions[quiz.currentQuestionIndex].answer}`}
                        </p>
                      </div>
                    </div>

                    <button
                      id="next-question-btn"
                      onClick={handleNextQuestion}
                      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs border-2 border-indigo-800 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      {quiz.currentQuestionIndex === quiz.questions.length - 1 ? 'Finish Quiz 🎉' : 'Next Question'} 
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}

              </motion.div>
            ) : (
              /* REPORT CARD / QUIZ COMPLETION SCREEN */
              <motion.div
                key="completion"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-slate-200 p-8 md:p-10 shadow-sm text-center space-y-8"
              >
                
                <div className="inline-block relative">
                  <div className="bg-yellow-50 p-6 border border-yellow-200">
                    <Star className="w-16 h-16 text-yellow-500 fill-yellow-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-4xl font-display uppercase tracking-wide text-indigo-950">Academy Report Card!</h2>
                  <p className="text-xs font-black uppercase tracking-wider text-slate-450">
                    You parsed through {quiz.questions.length} math problems successfully!
                  </p>
                </div>

                {/* Score Summary Metrics */}
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-4">
                  <div className="bg-slate-50 p-6 border border-slate-200">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Accuracy</span>
                    <span className="text-4xl font-display text-indigo-950 block mt-2">
                      {Math.round((quiz.score / quiz.questions.length) * 100)}%
                    </span>
                    <span className="text-[10px] font-black uppercase text-indigo-900/40 mt-1 block">({quiz.score} / {quiz.questions.length} Match)</span>
                  </div>

                  <div className="bg-amber-50/50 p-6 border border-amber-200">
                    <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest block">Chest Revenue</span>
                    <span className="text-4xl font-display text-amber-600 block mt-2">
                      +{quiz.coinsEarned}
                    </span>
                    <span className="text-[10px] font-black uppercase text-amber-500 mt-1 block">Added to balance</span>
                  </div>
                </div>

                {/* Encouragement text based on score */}
                <div className="p-4 bg-slate-50 text-indigo-950 rounded-none text-xs font-black uppercase tracking-wider max-w-md mx-auto border border-slate-200">
                  {Math.round((quiz.score / quiz.questions.length) * 100) === 100 ? (
                    <span>🌟 PERFECT SCORE! You achieved math wizardry status! +25 perfect score currency bonus unlocked!</span>
                  ) : Math.round((quiz.score / quiz.questions.length) * 100) >= 80 ? (
                    <span>🎉 SPECTACULAR WORK! Your brain is growing rapidly! Keep up the incredible work +10 high score coins awarded.</span>
                  ) : (
                    <span>💡 FANTASTIC RUN! Every mistake makes your master logic stronger. Keep practicing to unlock those rare companion pets!</span>
                  )}
                </div>

                {/* Actions Footer Button */}
                <div className="border-t border-slate-200 pt-8 flex flex-wrap items-center justify-center gap-4">
                  <button
                    id="reset-quiz-btn"
                    onClick={handleReset}
                    className="flex items-center gap-2 px-6 py-3 border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black uppercase tracking-widest text-xs cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset Menu
                  </button>

                  <button
                    id="try-quiz-again-btn"
                    onClick={startQuiz}
                    className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs border border-indigo-800 shadow-sm cursor-pointer"
                  >
                    <Star className="w-4 h-4 fill-white" /> Try Same Quiz Again!
                  </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

    </div>
  );
}
