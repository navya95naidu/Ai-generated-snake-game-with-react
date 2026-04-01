/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Trophy, RefreshCw, Music, Terminal, Cpu, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

const PLAYLIST = [
  {
    id: 1,
    title: "SIGNAL_LOST_01",
    artist: "VOID_ENGINE",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "text-[#0ff]"
  },
  {
    id: 2,
    title: "DATA_CORRUPTION",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "text-[#f0f]"
  },
  {
    id: 3,
    title: "NEURAL_OVERLOAD",
    artist: "CYBER_GHOST",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "text-[#0f0]"
  }
];

// --- Components ---

const SnakeGame = ({ onScoreChange }: { onScoreChange: (score: number) => void }) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setIsGameOver(false);
    setIsPaused(false);
    generateFood();
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE
      };

      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setIsGameOver(true);
        setIsPaused(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          onScoreChange(newScore);
          return newScore;
        });
        generateFood();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, isPaused, generateFood, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
        case ' ': setIsPaused(p => !p); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    gameLoopRef.current = setInterval(moveSnake, GAME_SPEED);
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake]);

  return (
    <div className="relative flex flex-col items-center crt-flicker">
      <div 
        className="grid bg-[#000] border-4 border-[#0ff] shadow-[0_0_20px_#0ff,inset_0_0_10px_#0ff]"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(80vw, 400px)',
          height: 'min(80vw, 400px)'
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div 
              key={i}
              className={`w-full h-full border-[1px] border-[#0ff]/10
                ${isSnake ? (isHead ? 'bg-[#0ff] shadow-[0_0_15px_#0ff]' : 'bg-[#0ff]/60') : ''}
                ${isFood ? 'bg-[#f0f] shadow-[0_0_20px_#f0f] animate-pulse' : ''}
              `}
            />
          );
        })}
      </div>

      <AnimatePresence>
        {(isGameOver || isPaused) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#000]/90 backdrop-blur-md z-10 border-4 border-[#f0f]"
          >
            {isGameOver ? (
              <div className="text-center space-y-6 p-8">
                <h2 className="text-6xl font-black text-[#f0f] glitch-text uppercase tracking-tighter" data-text="SYSTEM_FAILURE">SYSTEM_FAILURE</h2>
                <p className="text-[#0ff] text-2xl font-mono">RECOVERED_DATA: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-8 py-4 bg-[#0ff] text-[#000] font-black uppercase tracking-widest hover:bg-[#f0f] hover:text-[#fff] transition-all border-4 border-[#000]"
                >
                  REBOOT_SEQUENCE
                </button>
              </div>
            ) : (
              <div className="text-center space-y-8 p-8">
                <h2 className="text-6xl font-black text-[#0ff] glitch-text uppercase tracking-widest" data-text="IDLE_STATE">IDLE_STATE</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-12 py-6 bg-[#f0f] text-[#fff] font-black uppercase tracking-widest hover:bg-[#0ff] hover:text-[#000] transition-all border-4 border-[#fff] shadow-[0_0_30px_#f0f]"
                >
                  RESUME_PROCESS
                </button>
                <p className="text-[#0ff]/50 text-sm uppercase tracking-[0.5em]">INPUT_REQUIRED: [SPACE]</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MusicPlayer = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = PLAYLIST[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % PLAYLIST.length);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + PLAYLIST.length) % PLAYLIST.length);
  };

  return (
    <div className="w-full max-w-md bg-[#000] border-4 border-[#0ff] p-6 shadow-[0_0_20px_#0ff] crt-flicker">
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={handleNext}
      />
      
      <div className="flex items-center gap-6 mb-8 border-b-4 border-[#0ff]/30 pb-6">
        <div className={`w-20 h-20 bg-[#111] border-4 border-current flex items-center justify-center ${currentTrack.color} shadow-[inset_0_0_15px_rgba(0,0,0,0.8)]`}>
          <Activity size={40} className="animate-pulse" />
        </div>
        <div className="flex-1 overflow-hidden">
          <h3 className={`text-3xl font-black truncate uppercase tracking-tighter ${currentTrack.color} glitch-text`} data-text={currentTrack.title}>{currentTrack.title}</h3>
          <p className="text-[#0ff]/60 text-lg font-mono uppercase tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-10">
        <button onClick={handlePrev} className="p-3 text-[#0ff] hover:text-[#f0f] transition-colors border-2 border-transparent hover:border-[#f0f]">
          <SkipBack size={32} />
        </button>
        
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-20 h-20 bg-[#0ff] text-[#000] flex items-center justify-center hover:bg-[#f0f] hover:text-[#fff] transition-all border-4 border-[#000] shadow-[0_0_20px_#0ff]"
        >
          {isPlaying ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
        </button>

        <button onClick={handleNext} className="p-3 text-[#0ff] hover:text-[#f0f] transition-colors border-2 border-transparent hover:border-[#f0f]">
          <SkipForward size={32} />
        </button>
      </div>

      <div className="mt-8 flex items-center gap-4">
        <Cpu size={20} className="text-[#0ff]" />
        <div className="flex-1 h-4 bg-[#111] border-2 border-[#0ff] overflow-hidden">
          <motion.div 
            className="h-full bg-[#f0f]"
            animate={{ width: isPlaying ? '100%' : '10%' }}
            transition={{ duration: 20, ease: "linear" }}
          />
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('snake-highscore');
    if (saved) setHighScore(parseInt(saved));
  }, []);

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
    if (newScore > highScore) {
      setHighScore(newScore);
      localStorage.setItem('snake-highscore', newScore.toString());
    }
  };

  return (
    <div className="min-h-screen bg-[#000] text-[#0f0] font-sans flex flex-col items-center justify-center p-4 md:p-8 relative selection:bg-[#f0f] selection:text-[#fff]">
      <div className="static-noise" />
      
      <header className="mb-12 text-center relative z-10 screen-tear">
        <motion.h1 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-7xl md:text-9xl font-black uppercase tracking-tighter text-[#0ff] glitch-text"
          data-text="NEON_VOID"
        >
          NEON_VOID
        </motion.h1>
        
        <div className="flex items-center justify-center gap-16 mt-10 border-y-4 border-[#0ff]/20 py-6">
          <div className="flex flex-col items-center">
            <span className="text-sm text-[#0ff]/50 uppercase tracking-[0.5em] mb-2">RECOVERED_BITS</span>
            <span className="text-6xl font-black text-[#0ff] glitch-text" data-text={score.toString().padStart(4, '0')}>
              {score.toString().padStart(4, '0')}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-sm text-[#f0f]/50 uppercase tracking-[0.5em] mb-2">MAX_RECOVERY</span>
            <span className="text-6xl font-black text-[#f0f] glitch-text" data-text={highScore.toString().padStart(4, '0')}>
              {highScore.toString().padStart(4, '0')}
            </span>
          </div>
        </div>
      </header>

      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[1fr_450px] gap-12 items-start z-10">
        <section className="flex flex-col items-center justify-center p-8 bg-[#000] border-4 border-[#0ff]/30 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0ff]/5 to-transparent pointer-events-none" />
          <SnakeGame onScoreChange={handleScoreChange} />
          <div className="mt-10 text-[#0ff]/40 text-sm font-mono uppercase tracking-[0.4em] flex gap-8 border-t-2 border-[#0ff]/10 pt-6">
            <div className="flex items-center gap-2"><Terminal size={14} /> [ARROWS]_NAVIGATE</div>
            <div className="flex items-center gap-2"><Terminal size={14} /> [SPACE]_INTERRUPT</div>
          </div>
        </section>

        <aside className="flex flex-col gap-10">
          <div className="p-8 bg-[#000] border-4 border-[#f0f]/30">
            <h2 className="text-xl font-black uppercase tracking-[0.4em] text-[#f0f] mb-6 border-b-2 border-[#f0f]/20 pb-2">AUDIO_STREAM</h2>
            <MusicPlayer />
          </div>

          <div className="p-8 bg-[#000] border-4 border-[#0ff]/30 font-mono">
            <h2 className="text-xl font-black uppercase tracking-[0.4em] text-[#0ff] mb-6 border-b-2 border-[#0ff]/20 pb-2">SYSTEM_LOG</h2>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#0ff]/50">KERNEL_VER</span>
                <span className="text-[#0ff]">v0.9.4-BETA</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0ff]/50">MEMORY_ALLOC</span>
                <span className="text-[#0ff]">STABLE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#0ff]/50">THREAT_LEVEL</span>
                <span className="text-[#f0f] animate-pulse">CRITICAL</span>
              </div>
              <p className="text-[12px] text-[#0ff]/30 leading-tight uppercase mt-6">
                CONSUME_NODES. GROW_SEGMENTS. AVOID_SELF_COLLISION. THE_VOID_IS_INFINITE.
              </p>
            </div>
          </div>
        </aside>
      </main>

      <footer className="mt-16 text-[#0ff]/20 text-xs uppercase tracking-[1em] font-mono z-10">
        [REDACTED] // 2026_NEURAL_LINK_ESTABLISHED
      </footer>
    </div>
  );
}
