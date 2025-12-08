import React, { useState, useEffect, useRef } from 'react';
import { TimerConfig, TimerStatus } from './types';
import SettingsModal from './components/SettingsModal';
import Controls from './components/Controls';
import Confetti from './components/Confetti';
import { Gift } from 'lucide-react';

const DEFAULT_CONFIG: TimerConfig = {
  durationSeconds: 30,
  totalRounds: 10,
  startRound: 1,
};

function App() {
  // Config State
  const [config, setConfig] = useState<TimerConfig>(DEFAULT_CONFIG);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Timer State
  const [timeLeft, setTimeLeft] = useState(DEFAULT_CONFIG.durationSeconds);
  const [currentRound, setCurrentRound] = useState(DEFAULT_CONFIG.startRound);
  const [status, setStatus] = useState<TimerStatus>(TimerStatus.IDLE);

  // Refs for accurate timing and audio
  const timerIntervalRef = useRef<number | null>(null);
  const hasPlayedSoundRef = useRef(false);

  // Derived State
  const isUrgent = timeLeft <= 5 && timeLeft > 0 && status === TimerStatus.RUNNING;
  const isFinished = timeLeft === 0;

  // Sound Effect - Confetti Cannon Pop
  const playPop = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const t = ctx.currentTime;

      // 1. Thump (Oscillator)
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      
      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      
      oscGain.gain.setValueAtTime(0.8, t);
      oscGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

      osc.start(t);
      osc.stop(t + 0.2);

      // 2. Crack/Burst (Noise)
      const bufferSize = ctx.sampleRate * 0.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const noiseGain = ctx.createGain();
      
      noise.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      
      // Short, sharp burst
      noiseGain.gain.setValueAtTime(0.4, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.1); 

      noise.start(t);
    } catch (e) {
      console.error("Audio playback failed", e);
    }
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Timer Logic
  useEffect(() => {
    if (status === TimerStatus.RUNNING && timeLeft > 0) {
      hasPlayedSoundRef.current = false; // Reset sound flag when running
      timerIntervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setStatus(TimerStatus.FINISHED);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [status, timeLeft]);

  // Handle Finish (Sound)
  useEffect(() => {
    if (isFinished && !hasPlayedSoundRef.current) {
      playPop();
      hasPlayedSoundRef.current = true;
    }
  }, [isFinished]);

  // Handlers
  const handleTogglePlay = () => {
    if (status === TimerStatus.FINISHED) {
      // If finished, restart the current round
      setTimeLeft(config.durationSeconds);
      setStatus(TimerStatus.RUNNING);
      hasPlayedSoundRef.current = false;
    } else if (status === TimerStatus.RUNNING) {
      setStatus(TimerStatus.PAUSED);
    } else {
      setStatus(TimerStatus.RUNNING);
    }
  };

  const handleResetRound = () => {
    setStatus(TimerStatus.IDLE);
    setTimeLeft(config.durationSeconds);
    hasPlayedSoundRef.current = false;
  };

  const handleNextRound = () => {
    if (currentRound < config.totalRounds) {
      setCurrentRound((prev) => prev + 1);
      setStatus(TimerStatus.IDLE);
      setTimeLeft(config.durationSeconds);
      hasPlayedSoundRef.current = false;
    } else {
      // Game Over / Restart
      if (window.confirm("Game Finished! Start over?")) {
        setCurrentRound(1);
        setStatus(TimerStatus.IDLE);
        setTimeLeft(config.durationSeconds);
        hasPlayedSoundRef.current = false;
      }
    }
  };

  const handleSaveSettings = (newConfig: TimerConfig) => {
    setConfig(newConfig);
    // Reset current state to match new config
    setStatus(TimerStatus.IDLE);
    setTimeLeft(newConfig.durationSeconds);
    setCurrentRound(newConfig.startRound);
    hasPlayedSoundRef.current = false;
  };

  // Visual Classes
  const containerClasses = isUrgent
    ? "bg-red-600 text-white"
    : "bg-white text-red-600";
    
  const transitionClasses = "transition-colors duration-200 ease-in-out";

  // Circle Progress Calculation
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = config.durationSeconds > 0 ? timeLeft / config.durationSeconds : 0;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className={`relative w-full h-screen overflow-hidden flex flex-col items-center justify-center ${containerClasses} ${transitionClasses}`}>
      
      {isFinished && <Confetti />}

      {/* Header Info */}
      <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-30 pointer-events-none">
        <div className="flex flex-col pointer-events-auto">
           <div className={`flex items-center gap-2 text-xl font-bold uppercase tracking-wider opacity-80 ${isUrgent ? 'text-white' : 'text-gray-400'}`}>
              <Gift className="w-6 h-6" />
              <span>White Elephant</span>
           </div>
           <h1 className={`text-6xl font-black mt-2 leading-none ${isUrgent ? 'text-white' : 'text-gray-900'}`}>
             Round {currentRound}
             <span className={`text-4xl font-semibold ml-2 ${isUrgent ? 'text-red-200' : 'text-gray-300'}`}>
                / {config.totalRounds}
             </span>
           </h1>
        </div>
      </div>

      {/* Main Timer Display - Centered Container */}
      <div className="z-10 flex flex-col items-center justify-center relative">
        
        {/* Number Wrapper - Establishes positioning context for the ring */}
        <div className="relative flex items-center justify-center">
            
            {/* SVG Progress Ring - Absolute relative to number center 
                Reduced size from 95vmin to 65vmin to prevent overlapping controls
            */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none`}>
              <svg 
                className="w-[65vmin] h-[65vmin] transform -rotate-90" 
                viewBox="0 0 100 100"
              >
                {/* Track */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="transparent"
                  className="opacity-10"
                />
                {/* Progress */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="2.5"
                  fill="transparent"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className={`transition-all ease-linear ${status === TimerStatus.RUNNING ? 'duration-1000' : 'duration-300'}`}
                />
              </svg>
            </div>

            {/* The Countdown Number 
                Reduced size to scale with the smaller ring
            */}
            <span 
              className="text-[22vmin] leading-none font-black font-mono tracking-tighter tabular-nums relative z-20 select-none cursor-default"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {timeLeft}
            </span>
        </div>
        
        {/* Status Message - Below the number */}
        <div className="h-12 mt-4 relative z-20">
            {isFinished && (
                <span className="text-4xl font-bold uppercase tracking-widest animate-bounce text-red-600">
                    Time's Up!
                </span>
            )}
            {status === TimerStatus.PAUSED && !isFinished && (
                <span className="text-2xl font-bold uppercase tracking-widest opacity-50">
                    Paused
                </span>
            )}
        </div>
      </div>

      {/* Controls */}
      <Controls
        status={status}
        onTogglePlay={handleTogglePlay}
        onResetRound={handleResetRound}
        onNextRound={handleNextRound}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isLastRound={currentRound === config.totalRounds}
        inverted={isUrgent}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default App;