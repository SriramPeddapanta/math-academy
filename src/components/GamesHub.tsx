import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gamepad2, 
  Clock, 
  Trophy, 
  Coins, 
  Play, 
  RotateCcw, 
  Sparkles,
  Heart,
  Flame,
  Check,
  X
} from 'lucide-react';
import { playSelect, playCoin, playCorrect, playIncorrect, playBubblePop, playLevelUp } from '../utils/audio';
import { generateProblem } from '../utils/mathGenerator';
import { MathProblem } from '../types';

interface GamesHubProps {
  balloonHighScore: number;
  speedDashHighScore: number;
  onSaveGameScore: (gameType: 'balloonPop' | 'speedDash', score: number, coinsEarned: number) => void;
}

interface Balloon {
  id: number;
  value: number;
  color: string;
  xPercent: number;
  speed: number;
}

export default function GamesHub({ balloonHighScore, speedDashHighScore, onSaveGameScore }: GamesHubProps) {
  const [activeGame, setActiveGame] = useState<'menu' | 'balloonPop' | 'speedDash'>('menu');
  
  // Game Common States
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [timeLeft, setTimeLeft] = useState(45);
  const [isGameOver, setIsGameOver] = useState(false);

  // References
  const gameIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- BALLOON POP GAME STATES ---
  const [targetEquation, setTargetEquation] = useState<MathProblem | null>(null);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const balloonIdCounterRef = useRef(0);

  // --- SPEED DASH GAME STATES ---
  const [dashProblem, setDashProblem] = useState<MathProblem | null>(null);
  const [isStatementTrue, setIsStatementTrue] = useState(true);
  const [combo, setCombo] = useState(0);

  const startBalloonPop = () => {
    playLevelUp();
    setScore(0);
    setCoinsEarned(0);
    setTimeLeft(45);
    setIsGameOver(false);
    setIsPlaying(true);
    setActiveGame('balloonPop');
    balloonIdCounterRef.current = 0;

    const operators: ('addition' | 'subtraction' | 'multiplication' | 'division')[] = ['addition', 'subtraction', 'multiplication', 'division'];
    const randomOp = operators[Math.floor(Math.random() * operators.length)];
    const problem = generateProblem(randomOp, 'easy');
    setTargetEquation(problem);

    const initialBalloons = generateBalloonWave(problem.answer);
    setBalloons(initialBalloons);
  };

  const startSpeedDash = () => {
    playLevelUp();
    setScore(0);
    setCoinsEarned(0);
    setTimeLeft(35);
    setIsGameOver(false);
    setIsPlaying(true);
    setActiveGame('speedDash');
    setCombo(0);
    spawnNewDashProblem();
  };

  const generateBalloonWave = (corAnswer: number): Balloon[] => {
    const list: Balloon[] = [];
    const colors = [
      'bg-emerald-500 border-emerald-600 shadow-emerald-250',
      'bg-sky-500 border-sky-600 shadow-sky-250',
      'bg-rose-500 border-rose-600 shadow-rose-250',
      'bg-pink-500 border-pink-600 shadow-pink-250',
      'bg-indigo-500 border-indigo-600 shadow-indigo-250',
      'bg-amber-500 border-amber-650 shadow-amber-250',
      'bg-purple-500 border-purple-600 shadow-purple-250'
    ];

    list.push({
      id: balloonIdCounterRef.current++,
      value: corAnswer,
      color: colors[Math.floor(Math.random() * colors.length)],
      xPercent: Math.random() * 80 + 10,
      speed: Math.random() * 1.5 + 1.2
    });

    const optionsCount = 5;
    for (let i = 0; i < optionsCount; i++) {
      let offset = Math.floor(Math.random() * 12) + 1;
      if (Math.random() > 0.5) offset = -offset;
      const fakeVal = Math.max(0, corAnswer + offset);
      
      list.push({
        id: balloonIdCounterRef.current++,
        value: fakeVal === corAnswer ? fakeVal + 2 : fakeVal,
        color: colors[Math.floor(Math.random() * colors.length)],
        xPercent: Math.random() * 80 + 10,
        speed: Math.random() * 1.2 + 0.8
      });
    }

    return list.sort(() => Math.random() - 0.5);
  };

  useEffect(() => {
    if (activeGame === 'balloonPop' && isPlaying && !isGameOver) {
      const bTimer = setInterval(() => {
        setBalloons((prev) => {
          const updated = prev.map((b) => ({
            ...b,
            yPos: (b as any).yPos ? (b as any).yPos - b.speed : 100 - b.speed
          }));
          return updated;
        });
      }, 50);

      return () => clearInterval(bTimer);
    }
  }, [activeGame, isPlaying, isGameOver]);

  useEffect(() => {
    if (isPlaying && !isGameOver) {
      gameIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(gameIntervalRef.current!);
            handleGameOver();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (gameIntervalRef.current) clearInterval(gameIntervalRef.current);
    };
  }, [isPlaying, isGameOver, activeGame]);

  const handleGameOver = () => {
    setIsGameOver(true);
    onSaveGameScore(activeGame as any, score, coinsEarned);
  };

  const handleBalloonClick = (balloon: Balloon) => {
    if (isGameOver || !targetEquation) return;

    if (balloon.value === targetEquation.answer) {
      playBubblePop();
      playCoin();
      setScore((s) => s + 10);
      setCoinsEarned((c) => c + 3);

      const operators: ('addition' | 'subtraction' | 'multiplication' | 'division')[] = ['addition', 'subtraction', 'multiplication', 'division'];
      const randomOp = operators[Math.floor(Math.random() * operators.length)];
      const problem = generateProblem(randomOp, 'easy');
      setTargetEquation(problem);

      const nextBalloons = generateBalloonWave(problem.answer);
      setBalloons(nextBalloons);
    } else {
      playIncorrect();
      setTimeLeft((t) => Math.max(1, t - 3));
      setBalloons((prev) => prev.filter((b) => b.id !== balloon.id));
    }
  };

  const spawnNewDashProblem = () => {
    const operators: ('addition' | 'subtraction' | 'multiplication' | 'division')[] = ['addition', 'subtraction', 'multiplication', 'division'];
    const randomOp = operators[Math.floor(Math.random() * operators.length)];
    const problem = generateProblem(randomOp, Math.random() > 0.6 ? 'medium' : 'easy');

    const statementTrue = Math.random() > 0.5;
    setIsStatementTrue(statementTrue);

    if (!statementTrue) {
      let dispAns = problem.answer;
      let offset = Math.floor(Math.random() * 5) + 1;
      if (Math.random() > 0.5) offset = -offset;
      if (problem.operator === 'multiplication' && Math.random() > 0.5) {
        dispAns = Math.round(problem.answer * 1.5);
      } else {
        dispAns += offset;
      }
      
      if (dispAns === problem.answer) dispAns++;
      if (dispAns < 0) dispAns = problem.answer + 1;

      const plainEq = problem.question.split('=')[0].trim();
      problem.question = `${plainEq} = ${dispAns}`;
    } else {
      const plainEq = problem.question.split('=')[0].trim();
      problem.question = `${plainEq} = ${problem.answer}`;
    }

    setDashProblem(problem);
  };

  const handleDashResolve = (userGuess: boolean) => {
    if (isGameOver || !dashProblem) return;

    const isMatch = userGuess === isStatementTrue;

    if (isMatch) {
      playCoin();
      const currentCombo = combo + 1;
      setCombo(currentCombo);

      const pointGained = 5;
      const coinGained = currentCombo >= 5 ? 3 : 1;

      setScore((s) => s + pointGained);
      setCoinsEarned((c) => c + coinGained);
    } else {
      playIncorrect();
      setCombo(0);
      setTimeLeft((t) => Math.max(1, t - 2));
    }

    spawnNewDashProblem();
  };

  const quitToMenu = () => {
    playSelect();
    setActiveGame('menu');
    setIsPlaying(false);
    setIsGameOver(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8" id="games-hub-container">
      
      {activeGame === 'menu' && (
        /* GAMES LIST SELECTOR MENU */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-8"
        >
          {/* Headline - Bold Style */}
          <div className="text-center space-y-3 bg-white border border-slate-200 p-8">
            <div className="w-14 h-14 bg-indigo-600 rounded-none flex items-center justify-center text-white font-black text-2xl shadow-sm border border-indigo-700 mx-auto">
              <Gamepad2 className="w-6 h-6" />
            </div>
            <h2 className="text-4xl font-display uppercase tracking-wide text-indigo-950">Super Math Playground!</h2>
            <p className="text-xs font-black uppercase tracking-wider text-slate-400 max-w-lg mx-auto">
              Ready to test your math reflexes? Play challenging games to claim high scores and loads of gold!
            </p>
          </div>

          {/* Cards catalog */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Balloon Pop Card */}
            <div className="bg-white border border-slate-200 p-8 flex flex-col justify-between hover:border-slate-350 transition-colors">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">🎈</span>
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-250 px-4 py-1 rounded-none text-xs font-black text-indigo-950 uppercase">
                    <Trophy className="w-3.5 h-3.5" /> High Score: {balloonHighScore}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-display uppercase tracking-wide text-indigo-950">Balloon Pop Chase!</h3>
                  <p className="text-xs uppercase tracking-normal leading-relaxed text-indigo-900/60 font-bold mt-2">
                    Balloons float upwards with different values. Scan the mission and pop the correct math matches before they escape!
                  </p>
                </div>
              </div>
              <button
                id="play-balloon-pop"
                onClick={startBalloonPop}
                className="w-full mt-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs border-2 border-indigo-800 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white inline-block mr-1.5" /> Start Popping Run
              </button>
            </div>

            {/* Speed Dash Card */}
            <div className="bg-white border border-slate-200 p-8 flex flex-col justify-between hover:border-slate-350 transition-colors">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">⚡️</span>
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-250 px-4 py-1 rounded-none text-xs font-black text-indigo-950 uppercase">
                    <Trophy className="w-3.5 h-3.5" /> High Score: {speedDashHighScore}
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-display uppercase tracking-wide text-indigo-950">Math statement run!</h3>
                  <p className="text-xs uppercase tracking-normal leading-relaxed text-indigo-900/60 font-bold mt-2">
                    A lightning speed math runner. Equations appear; instantly decide if they are True or False of their sum. Go on streaks for crazy gold multipliers!
                  </p>
                </div>
              </div>
              <button
                id="play-speed-dash"
                onClick={startSpeedDash}
                className="w-full mt-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-widest text-xs border-2 border-indigo-800 transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white inline-block mr-1.5" /> Start Statement Sprint
              </button>
            </div>

          </div>
        </motion.div>
      )}

      {/* balloon pop screen container */}
      {activeGame === 'balloonPop' && isPlaying && (
        <div className="space-y-4">
          
          {/* Header Stats */}
          <div className="flex items-center justify-between bg-white border border-slate-200 p-4 shadow-sm">
            <button 
              id="quit-balloon-pop"
              onClick={quitToMenu}
              className="px-6 py-2 bg-slate-50 border border-slate-200 text-indigo-950 font-black uppercase tracking-wider text-[10px] cursor-pointer"
            >
              Quit Run
            </button>
            <div className="flex items-center gap-4 text-xs font-black uppercase tracking-wider">
              <span className="bg-slate-50 text-indigo-950 px-4 py-1.5 border border-slate-200">
                Score: {score}
              </span>
              <span className="bg-slate-50 text-amber-600 px-4 py-1.5 border border-amber-250 flex items-center gap-1">
                🪙 +{coinsEarned}
              </span>
              <span className="text-rose-600 flex items-center gap-1">
                ⏱️ {timeLeft}s
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!isGameOver ? (
              <motion.div
                key="bp-main"
                className="bg-slate-50 border border-slate-200 p-6 relative overflow-hidden h-[450px] flex flex-col justify-between"
              >
                {/* Target Equation Headline */}
                <div className="text-center bg-white border border-slate-250 p-4 shadow-xs z-10 max-w-sm mx-auto">
                  <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400 block">MATH TARGET:</span>
                  <div className="text-xl font-black text-indigo-950 mt-1 uppercase">
                    What balloon equals:{' '}
                    <span className="text-indigo-650 bg-slate-50 border border-slate-150 px-2.5 py-0.5 ml-1">
                      {targetEquation?.question.replace('=', '').replace('?', '').trim()}
                    </span>
                  </div>
                </div>

                {/* Floating Balloons Stage */}
                <div className="flex-1 relative w-full h-full overflow-hidden mt-4">
                  {balloons.map((b) => {
                    const yOffset = (b as any).yPos !== undefined ? (b as any).yPos : 100;
                    return (
                      <motion.button
                        key={b.id}
                        id={`balloon-btn-${b.id}`}
                        onClick={() => handleBalloonClick(b)}
                        className={`absolute w-14 h-18 rounded-t-full rounded-b-2xl border font-black text-md text-white flex flex-col items-center justify-center cursor-pointer transition-transform transform active:scale-90 ${b.color}`}
                        style={{
                          left: `${b.xPercent}%`,
                          bottom: `${yOffset}%`,
                        }}
                      >
                        <span>{b.value}</span>
                        <div className="absolute -bottom-3.5 w-0.5 h-3.5 bg-gray-400/50" />
                      </motion.button>
                    );
                  })}
                </div>

              </motion.div>
            ) : (
              /* GAME END REPORT CARD */
              <motion.div
                key="bp-end"
                className="bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6"
              >
                <div className="inline-block bg-slate-50 p-5 border border-slate-200">
                  <Trophy className="w-14 h-14 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-3xl font-display uppercase tracking-wide text-indigo-950">Popping Run Complete!</h3>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mt-1">Excellent arithmetic reaction timing!</p>
                </div>

                <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
                  <div className="p-4 bg-slate-50 border border-slate-205">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Your Score:</span>
                    <span className="text-2xl font-display text-indigo-900 block mt-1">{score} pts</span>
                  </div>
                  <div className="p-4 bg-amber-50/50 border border-amber-205">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">Coins Earned:</span>
                    <span className="text-2xl font-display text-amber-600 block mt-1">+{coinsEarned}</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                  <button onClick={quitToMenu} className="px-6 py-3 bg-white border border-slate-200 font-extrabold uppercase tracking-wider text-xs text-indigo-950 cursor-pointer">
                    Return to Playground
                  </button>
                  <button onClick={startBalloonPop} className="px-8 py-3 bg-indigo-600 text-white font-black uppercase tracking-widest text-xs border-2 border-indigo-800 cursor-pointer">
                    Play Again 🎈
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      )}

      {/* Speed dash screen container */}
      {activeGame === 'speedDash' && isPlaying && (
        <div className="space-y-4">
          
          {/* Header stats */}
          <div className="flex items-center justify-between bg-white border border-slate-200 p-4 shadow-sm">
            <button 
              id="quit-speed-dash"
              onClick={quitToMenu}
              className="px-6 py-2 bg-slate-50 border border-slate-200 text-indigo-950 font-black uppercase tracking-wider text-[10px] cursor-pointer"
            >
              Quit Sprint
            </button>
            <div className="flex items-center gap-4 text-xs font-black uppercase tracking-wider">
              {combo >= 3 && (
                <span className="flex items-center gap-1.5 bg-amber-50 text-amber-800 px-3 py-1.5 border border-amber-250 animate-bounce">
                  <Flame className="w-3.5 h-3.5 fill-amber-450 text-amber-550" /> combo: {combo}x
                </span>
              )}
              <span className="bg-slate-50 text-indigo-950 px-4 py-1.5 border border-slate-200">
                Score: {score}
              </span>
              <span className="bg-slate-50 text-amber-600 px-4 py-1.5 border border-amber-250 flex items-center gap-1">
                🪙 +{coinsEarned}
              </span>
              <span className="text-rose-600 flex items-center gap-1">
                ⏱️ {timeLeft}s
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!isGameOver ? (
              <motion.div
                key="sd-main"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-slate-50 border border-slate-200 p-8 relative overflow-hidden"
              >
                {/* Dash content panel */}
                <div className="text-center py-10 space-y-8 bg-white border border-slate-200 p-8 shadow-xs">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-950/60 bg-slate-50 border border-slate-150 px-4 py-1.5">
                    accurate true or false solver sprinter!
                  </span>

                  <p 
                    className="text-5xl sm:text-6xl font-display text-indigo-950 tracking-wide select-all"
                    id="dash-problem-equation"
                  >
                    {dashProblem?.question}
                  </p>

                  {/* Yes or No buttons */}
                  <div className="flex items-center justify-center gap-4 max-w-md mx-auto">
                    <button
                      id="dash-answer-false"
                      onClick={() => handleDashResolve(false)}
                      className="p-5 flex-1 bg-rose-600 hover:bg-rose-700 text-white font-black text-md uppercase tracking-wider border-2 border-rose-800 transform active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <X className="w-5 h-5 stroke-[3]" /> False
                    </button>

                    <button
                      id="dash-answer-true"
                      onClick={() => handleDashResolve(true)}
                      className="p-5 flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-md uppercase tracking-wider border-2 border-emerald-800 transform active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-5 h-5 stroke-[3]" /> True
                    </button>
                  </div>
                </div>

                <div className="text-center mt-6">
                  <p className="text-xs font-black uppercase tracking-wider text-slate-400">Streak of 5 correct grants gold multipliers! Double coin payouts! ⭐</p>
                </div>

              </motion.div>
            ) : (
              /* GAME END REPORT CARD */
              <motion.div
                key="sd-end"
                className="bg-white border border-slate-200 p-8 shadow-sm text-center space-y-6"
              >
                <div className="inline-block bg-slate-50 p-5 border border-slate-200">
                  <Trophy className="w-14 h-14 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-3xl font-display uppercase tracking-wide text-indigo-950">Sprint Complete!</h3>
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mt-1">Excellent statement estimation reflexes, math ninja!</p>
                </div>

                <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
                  <div className="p-4 bg-slate-50 border border-slate-205">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">Your Score:</span>
                    <span className="text-2xl font-display text-indigo-900 block mt-1">{score} pts</span>
                  </div>
                  <div className="p-4 bg-amber-50/50 border border-amber-205">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 block">Coins Earned:</span>
                    <span className="text-2xl font-display text-amber-600 block mt-1">+{coinsEarned}</span>
                  </div>
                </div>

                <div className="flex justify-center gap-4 pt-4">
                  <button onClick={quitToMenu} className="px-6 py-3 bg-white border border-slate-200 font-extrabold uppercase tracking-wider text-xs text-indigo-950 cursor-pointer">
                    Return to Playground
                  </button>
                  <button onClick={startSpeedDash} className="px-8 py-3 bg-indigo-600 text-white font-black uppercase tracking-widest text-xs border-2 border-indigo-800 cursor-pointer">
                    Play Again ⚡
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
