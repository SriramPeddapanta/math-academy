import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Minus, 
  Sparkles, 
  Award, 
  BookOpen,
  Info 
} from 'lucide-react';
import { playSelect, playCorrect, playLevelUp } from '../utils/audio';

interface LessonsHubProps {
  completedLessons: string[];
  onCompleteLesson: (lessonId: string) => void;
}

export default function LessonsHub({ completedLessons, onCompleteLesson }: LessonsHubProps) {
  const [selectedLesson, setSelectedLesson] = useState<'addition' | 'subtraction' | 'multiplication' | 'division'>('addition');
  
  // Addition States
  const [addVal1, setAddVal1] = useState(4);
  const [addVal2, setAddVal2] = useState(3);
  const [isAddingMerged, setIsAddingMerged] = useState(false);

  // Subtraction States
  const [subVal1, setSubVal1] = useState(7);
  const [subVal2, setSubVal2] = useState(3);
  const [isSubtractingPop, setIsSubtractingPop] = useState(false);

  // Multiplication States
  const [mulGroups, setMulGroups] = useState(3);
  const [mulItems, setMulItems] = useState(4);
  const [isMultiplicationRevealed, setIsMultiplicationRevealed] = useState(false);

  // Division States
  const [divTotal, setDivTotal] = useState(12);
  const [divGroups, setDivGroups] = useState(3);
  const [isDivisionShared, setIsDivisionShared] = useState(false);

  const isCompleted = completedLessons.includes(selectedLesson);

  const triggerMastery = () => {
    if (!isCompleted) {
      playLevelUp();
      onCompleteLesson(selectedLesson);
    } else {
      playCorrect();
    }
  };

  const handleLessonClick = (lessonKey: 'addition' | 'subtraction' | 'multiplication' | 'division') => {
    playSelect();
    setSelectedLesson(lessonKey);
    // Reset state flags for transitions
    setIsAddingMerged(false);
    setIsSubtractingPop(false);
    setIsMultiplicationRevealed(false);
    setIsDivisionShared(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8" id="lessons-hub-container">
      {/* Introduction Banner - Bold Theme */}
      <div className="bg-white p-8 border border-slate-200 mb-8 flex flex-col md:flex-row items-center gap-6 shadow-sm">
        <div className="w-14 h-14 bg-indigo-600 rounded-none flex items-center justify-center text-white font-black text-2xl shadow-md border-2 border-indigo-700">
          ?
        </div>
        <div className="text-center md:text-left flex-1">
          <h2 className="text-3xl font-display uppercase tracking-wide text-indigo-950">Learn Step-By-Step</h2>
          <p className="text-sm font-bold text-indigo-900/60 mt-1 uppercase tracking-wider">
            Explore with playful, interactive toys before testing your skills. Master kids logic to claim <strong className="text-amber-500 font-extrabold">20 coins</strong>.
          </p>
        </div>
      </div>

      {/* Lesson Selector - Bold Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { key: 'addition', label: 'Addition (+)', color: 'border-yellow-400 bg-yellow-50 text-yellow-950', emoji: '🍎' },
          { key: 'subtraction', label: 'Subtraction (-)', color: 'border-sky-400 bg-sky-50 text-sky-950', emoji: '🎈' },
          { key: 'multiplication', label: 'Multiplication (×)', color: 'border-purple-400 bg-purple-50 text-purple-950', emoji: '⭐️' },
          { key: 'division', label: 'Division (÷)', color: 'border-rose-400 bg-rose-50 text-rose-950', emoji: '🍬' }
        ].map((item) => {
          const isCurrent = selectedLesson === item.key;
          const isDone = completedLessons.includes(item.key);
          return (
            <button
              key={item.key}
              id={`lesson-tab-${item.key}`}
              onClick={() => handleLessonClick(item.key as any)}
              className={`p-6 border text-center relative overflow-hidden transition-all duration-200 cursor-pointer ${
                isCurrent 
                  ? `${item.color} border-4 font-black ring-slate-200`
                  : 'bg-white text-indigo-950 border-slate-200 hover:bg-slate-50 font-bold'
              }`}
            >
              <span className="text-4xl block mb-2">{item.emoji}</span>
              <span className="text-sm font-display uppercase tracking-wide">{item.label}</span>
              {isDone && (
                <span className="absolute top-2 right-2 bg-emerald-600 text-white font-black text-[10px] px-2 py-0.5 uppercase tracking-widest border border-emerald-700">
                  Dey
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Toys Display Area */}
      <div className="bg-white border border-slate-200 p-8 shadow-sm mb-6" id="learning-toy-container">
        <AnimatePresence mode="wait">
          
          {/* ADDITION TOY */}
          {selectedLesson === 'addition' && (
            <motion.div
              key="addition"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                <span className="text-2xl font-display uppercase tracking-wide text-indigo-950">
                  🍎 Addition Apple Orchard
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-indigo-900/60 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Adjust the groups of apples!
                </span>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-6 bg-slate-50/50 p-6 border border-slate-200">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Green Apples:</span>
                  <button 
                    onClick={() => { playSelect(); setAddVal1(Math.max(1, addVal1 - 1)); setIsAddingMerged(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{addVal1}</span>
                  <button 
                    onClick={() => { playSelect(); setAddVal1(Math.min(10, addVal1 + 1)); setIsAddingMerged(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="text-3xl font-display text-slate-300 select-none">+</span>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Red Apples:</span>
                  <button 
                    onClick={() => { playSelect(); setAddVal2(Math.max(1, addVal2 - 1)); setIsAddingMerged(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{addVal2}</span>
                  <button 
                    onClick={() => { playSelect(); setAddVal2(Math.min(10, addVal2 + 1)); setIsAddingMerged(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Apple Orchard Panel */}
              <div className="min-h-[220px] border border-slate-250 rounded-none p-8 flex flex-col items-center justify-center gap-6 bg-slate-50/20 overflow-hidden">
                <div className="flex flex-wrap items-center justify-center gap-6">
                  {/* Left Group */}
                  <div className="flex flex-wrap max-w-[220px] gap-2 items-center justify-center p-4 bg-emerald-50/50 border border-emerald-200 min-h-[80px]">
                    {Array.from({ length: addVal1 }).map((_, i) => (
                      <motion.div
                        key={`green-${i}`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-4xl filter drop-shadow-sm select-none"
                      >
                        🍏
                      </motion.div>
                    ))}
                  </div>

                  {/* Plus Symbol */}
                  <div className="text-3xl font-display text-indigo-950 px-2">+</div>

                  {/* Right Group */}
                  <div className="flex flex-wrap max-w-[220px] gap-2 items-center justify-center p-4 bg-rose-50/50 border border-rose-200 min-h-[80px]">
                    {Array.from({ length: addVal2 }).map((_, i) => (
                      <motion.div
                        key={`red-${i}`}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-4xl filter drop-shadow-sm select-none"
                      >
                        🍎
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Formula representation */}
                <div className="text-center w-full mt-4">
                  {!isAddingMerged ? (
                    <button
                      id="addition-action-btn"
                      onClick={() => { playCorrect(); setIsAddingMerged(true); }}
                      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs border-2 border-indigo-800 shadow-sm transition-all"
                    >
                      Count Team Apple! 🍎✨
                    </button>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-block p-6 bg-white border border-slate-350 rounded-none text-center shadow-xs"
                    >
                      <span className="text-sm font-black uppercase tracking-widest text-indigo-900/60 block mb-2">Equation Breakdown</span>
                      <div className="text-3xl font-display text-indigo-950 tracking-wide">
                        {addVal1} <span className="text-emerald-600">🍏</span> + {addVal2} <span className="text-rose-600">🍎</span> = {addVal1 + addVal2} Apples! 🎉
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* SUBTRACTION TOY */}
          {selectedLesson === 'subtraction' && (
            <motion.div
              key="subtraction"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                <span className="text-2xl font-display uppercase tracking-wide text-indigo-950">
                  🎈 Subtraction Balloon Pop
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-indigo-900/60 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Experience take-away logic!
                </span>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-6 bg-slate-50/50 p-6 border border-slate-200">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Total Balloons:</span>
                  <button 
                    onClick={() => { 
                      playSelect(); 
                      const nextVal = Math.max(1, subVal1 - 1);
                      setSubVal1(nextVal);
                      setSubVal2(Math.min(subVal2, nextVal));
                      setIsSubtractingPop(false);
                    }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{subVal1}</span>
                  <button 
                    onClick={() => { playSelect(); setSubVal1(Math.min(10, subVal1 + 1)); setIsSubtractingPop(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="text-3xl font-display text-slate-300 select-none">-</span>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Take Away:</span>
                  <button 
                    onClick={() => { playSelect(); setSubVal2(Math.max(1, subVal2 - 1)); setIsSubtractingPop(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{subVal2}</span>
                  <button 
                    onClick={() => { playSelect(); setSubVal2(Math.min(subVal1, subVal2 + 1)); setIsSubtractingPop(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Subtraction Panel */}
              <div className="min-h-[220px] border border-slate-250 rounded-none p-8 flex flex-col items-center justify-center gap-6 bg-slate-50/20 overflow-hidden">
                <div className="flex flex-wrap items-center justify-center gap-3 max-w-lg">
                  {Array.from({ length: subVal1 }).map((_, i) => {
                    const isPopped = i >= subVal1 - subVal2;
                    return (
                      <motion.div
                        key={`balloon-${i}`}
                        className="relative"
                        animate={{
                          y: isSubtractingPop && isPopped ? [0, 8, -100] : 0,
                          opacity: isSubtractingPop && isPopped ? 0.2 : 1,
                        }}
                        transition={{ duration: 0.5 }}
                      >
                        <span className="text-4xl filter drop-shadow-sm select-none block">
                          {isSubtractingPop && isPopped ? '💥' : '🎈'}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="text-center w-full mt-4">
                  {!isSubtractingPop ? (
                    <button
                      id="subtraction-action-btn"
                      onClick={() => { playCorrect(); setIsSubtractingPop(true); }}
                      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs border-2 border-indigo-800 shadow-sm transition-all"
                    >
                      Pop to Subtraction! 🎈💥
                    </button>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-block p-6 bg-white border border-slate-355 rounded-none text-center"
                    >
                      <span className="text-sm font-black uppercase tracking-widest text-indigo-900/60 block mb-2">Equation Breakdown</span>
                      <div className="text-3xl font-display text-indigo-950 tracking-wide">
                        {subVal1} 🎈 - {subVal2} 🎈 = {subVal1 - subVal2} Left! 🎉
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* MULTIPLICATION TOY */}
          {selectedLesson === 'multiplication' && (
            <motion.div
              key="multiplication"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                <span className="text-2xl font-display uppercase tracking-wide text-indigo-950">
                  ⭐️ Multiplication Star Grouping
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-indigo-900/60 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Visual groups helper!
                </span>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-6 bg-slate-50/50 p-6 border border-slate-200">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Groups:</span>
                  <button 
                    onClick={() => { playSelect(); setMulGroups(Math.max(1, mulGroups - 1)); setIsMultiplicationRevealed(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{mulGroups}</span>
                  <button 
                    onClick={() => { playSelect(); setMulGroups(Math.min(5, mulGroups + 1)); setIsMultiplicationRevealed(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="text-3xl font-display text-slate-300 select-none">×</span>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Items per Group:</span>
                  <button 
                    onClick={() => { playSelect(); setMulItems(Math.max(1, mulItems - 1)); setIsMultiplicationRevealed(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{mulItems}</span>
                  <button 
                    onClick={() => { playSelect(); setMulItems(Math.min(5, mulItems + 1)); setIsMultiplicationRevealed(false); }}
                    className="w-8 h-8 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Panel */}
              <div className="min-h-[220px] border border-slate-250 rounded-none p-8 flex flex-col items-center justify-center gap-6 bg-slate-50/20 overflow-hidden">
                <div className="flex flex-wrap items-center justify-center gap-4 max-w-full">
                  {Array.from({ length: mulGroups }).map((_, idx) => (
                    <motion.div
                      key={`group-${idx}`}
                      initial={{ scale: 0.9 }}
                      animate={{ scale: 1 }}
                      className="p-4 bg-purple-50/50 border border-purple-200 rounded-none flex flex-wrap gap-2 justify-center items-center max-w-[120px] min-h-[80px]"
                    >
                      {Array.from({ length: mulItems }).map((_, s) => (
                        <span
                          key={`star-${idx}-${s}`}
                          className="text-2xl filter drop-shadow-sm select-none"
                        >
                          ⭐️
                        </span>
                      ))}
                    </motion.div>
                  ))}
                </div>

                <div className="text-center w-full mt-4">
                  {!isMultiplicationRevealed ? (
                    <button
                      id="multiplication-action-btn"
                      onClick={() => { playCorrect(); setIsMultiplicationRevealed(true); }}
                      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs border-2 border-indigo-800 shadow-sm transition-all"
                    >
                      Reveal Multiplication Power! ⭐️⚡
                    </button>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-block p-6 bg-white border border-slate-350 rounded-none text-center"
                    >
                      <h4 className="text-[10px] font-black tracking-widest text-indigo-400 uppercase">Repeated Addition Equation:</h4>
                      <p className="text-sm font-bold text-indigo-950 mt-1 block mb-2">
                        {Array.from({ length: mulGroups }).map(() => mulItems).join(' + ')} = {mulGroups * mulItems}
                      </p>
                      <div className="text-3xl font-display text-indigo-950 tracking-wide">
                        {mulGroups} × {mulItems} = {mulGroups * mulItems} Stars! 🎉
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* DIVISION TOY */}
          {selectedLesson === 'division' && (
            <motion.div
              key="division"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 gap-2">
                <span className="text-2xl font-display uppercase tracking-wide text-indigo-950">
                  🍬 Division Candy Share
                </span>
                <span className="text-xs font-black uppercase tracking-widest text-indigo-900/60 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" /> Understand fair division!
                </span>
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-center gap-6 bg-slate-50/50 p-6 border border-slate-200">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Total Candies:</span>
                  <button 
                    onClick={() => { 
                      playSelect(); 
                      let current = divTotal;
                      if (current === 6) current = 12;
                      else if (current === 8) current = 6;
                      else if (current === 12) current = 8;
                      else current = 12;

                      setDivTotal(current);
                      // Adjust groups to divisor
                      if (current === 6) setDivGroups(3);
                      if (current === 8) setDivGroups(4);
                      setIsDivisionShared(false);
                    }}
                    className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black uppercase tracking-wider text-[10px] cursor-pointer"
                  >
                    Adjust
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-12 text-center">{divTotal}</span>
                </div>

                <span className="text-3xl font-display text-slate-300 select-none">÷</span>

                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-950">Bowls to share:</span>
                  <button 
                    onClick={() => { 
                      playSelect(); 
                      let nextGroups = divGroups === 2 ? 3 : 2;
                      if (divTotal === 8) nextGroups = divGroups === 2 ? 4 : 2;
                      setDivGroups(nextGroups);
                      setIsDivisionShared(false);
                    }}
                    className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-indigo-950 font-black uppercase tracking-wider text-[10px] cursor-pointer"
                  >
                    Toggle Bowls
                  </button>
                  <span className="text-4xl font-display text-indigo-950 w-8 text-center">{divGroups}</span>
                </div>
              </div>

              {/* Visual Partition */}
              <div className="min-h-[220px] border border-slate-250 rounded-none p-8 flex flex-col items-center justify-center gap-6 bg-slate-50/20 overflow-hidden">
                
                {!isDivisionShared ? (
                  <div className="text-center">
                    <span className="text-xs font-black uppercase tracking-widest text-indigo-900/60 block mb-3">Unshared Candy Stack:</span>
                    <div className="flex flex-wrap items-center justify-center gap-2 max-w-sm border border-slate-200 bg-white p-4">
                      {Array.from({ length: divTotal }).map((_, i) => (
                        <span key={`candy-${i}`} className="text-3xl filter drop-shadow-sm select-none">🍬</span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ y: 15 }}
                    animate={{ y: 0 }}
                    className="flex flex-wrap items-center justify-center gap-6 max-w-full"
                  >
                    {Array.from({ length: divGroups }).map((_, bIdx) => (
                      <div 
                        key={`bowl-${bIdx}`} 
                        className="bg-white border-2 border-rose-200 rounded-none p-4 flex flex-col items-center justify-center min-w-[130px] min-h-[115px]"
                      >
                        <span className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-2">Bowl {bIdx + 1}</span>
                        <div className="flex flex-wrap gap-1.5 items-center justify-center">
                          {Array.from({ length: divTotal / divGroups }).map((_, candyIdx) => (
                            <motion.span 
                              key={`shared-candy-${bIdx}-${candyIdx}`}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="text-2xl filter drop-shadow-xs"
                            >
                              🍬
                            </motion.span>
                          ))}
                        </div>
                        <span className="text-xs font-black text-rose-600 mt-2 block">
                          Total: {divTotal / divGroups}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}

                <div className="text-center w-full mt-4">
                  {!isDivisionShared ? (
                    <button
                      id="division-action-btn"
                      onClick={() => { playCorrect(); setIsDivisionShared(true); }}
                      className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs border-2 border-indigo-800 shadow-sm transition-all"
                    >
                      Share Candies Sharply! 🍬🥄
                    </button>
                  ) : (
                    <motion.div 
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-block p-6 bg-white border border-slate-350 rounded-none text-center"
                    >
                      <span className="text-sm font-black uppercase tracking-widest text-indigo-900/60 block mb-2">Equation Breakdown</span>
                      <div className="text-3xl font-display text-indigo-950 tracking-wide">
                        {divTotal} 🍬 ÷ {divGroups} Bowls = {divTotal / divGroups} Candies each! 🎉
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Completion & Mastery Reward Card */}
      <div className="bg-white border border-slate-200 p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className={`p-4 rounded-none text-white ${isCompleted ? 'bg-emerald-600 border border-emerald-700' : 'bg-slate-200 border border-slate-300'}`}>
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-display uppercase tracking-wider text-indigo-950">
              {isCompleted ? 'Mastered!' : 'Master this Lesson?'}
            </h3>
            <p className="text-xs text-indigo-900/60 font-bold uppercase tracking-wider mt-1">
              {isCompleted ? 'You earned +20 Coins for this lesson!' : 'Read the steps, work the toys, and click to grab rewards!'}
            </p>
          </div>
        </div>

        <button
          id="claim-lesson-mastery-btn"
          onClick={triggerMastery}
          disabled={isCompleted}
          className={`flex items-center gap-2 px-8 py-3 font-black text-xs uppercase tracking-widest transition-all cursor-pointer ${
            isCompleted 
              ? 'bg-emerald-50 text-emerald-700 cursor-not-allowed border-2 border-emerald-200'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-emerald-800 shadow-md'
          }`}
        >
          <Sparkles className="w-4 h-4 animate-spin" />
          {isCompleted ? 'Claimed! ✓' : 'I Mastered This! (+20 Coins)'}
        </button>
      </div>

    </div>
  );
}
