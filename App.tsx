import React, { useState, useEffect, useRef } from 'react';
import { TimerConfig, TimerStatus } from './types';
import SettingsModal from './components/SettingsModal';
import Controls from './components/Controls';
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

  // Refs for accurate timing
  const timerIntervalRef = useRef<number | null>(null);

  // Derived State
  const isUrgent = timeLeft <= 5 && timeLeft > 0 && status === TimerStatus.RUNNING;
  const isFinished = timeLeft === 0;

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Timer Logic
  useEffect(() => {
    if (status === TimerStatus.RUNNING && timeLeft > 0) {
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

  // Handlers
  const handleTogglePlay = () => {
    if (status === TimerStatus.FINISHED) {
      // If finished, restart the current round
      setTimeLeft(config.durationSeconds);
      setStatus(TimerStatus.RUNNING);
    } else if (status === TimerStatus.RUNNING) {
      setStatus(TimerStatus.PAUSED);
    } else {
      setStatus(TimerStatus.RUNNING);
    }
  };

  const handleResetRound = () => {
    setStatus(TimerStatus.IDLE);
    setTimeLeft(config.durationSeconds);
  };

  const handleNextRound = () => {
    if (currentRound < config.totalRounds) {
      setCurrentRound((prev) => prev + 1);
      setStatus(TimerStatus.IDLE);
      setTimeLeft(config.durationSeconds);
    } else {
      // Game Over / Restart
      if (window.confirm("Game Finished! Start over?")) {
        setCurrentRound(1);
        setStatus(TimerStatus.IDLE);
        setTimeLeft(config.durationSeconds);
      }
    }
  };

  const handleSaveSettings = (newConfig: TimerConfig) => {
    setConfig(newConfig);
    // Reset current state to match new config
    setStatus(TimerStatus.IDLE);
    setTimeLeft(newConfig.durationSeconds);
    setCurrentRound(newConfig.startRound);
  };

  // Visual Classes
  // Default: bg-white text-red-600
  // Urgent: bg-red-600 text-white
  const containerClasses = isUrgent
    ? "bg-red-600 text-white"
    : "bg-white text-red-600";
    
  // Smooth transitions for background color
  const transitionClasses = "transition-colors duration-200 ease-in-out";

  // Circle Progress Calculation
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / config.durationSeconds;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className={`relative w-full h-screen overflow-hidden flex flex-col items-center justify-center ${containerClasses} ${transitionClasses}`}>
      
      {/* SVG Progress Ring - Positioned absolutely to ensure centering relative to viewport */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <svg 
            className="w-[95vmin] h-[95vmin] transform -rotate-90 transition-all duration-300" 
            viewBox="0 0 100 100"
          >
            {/* Track */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="2"
              fill="transparent"
              className="opacity-10"
            />
            {/* Progress */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="3"
              fill="transparent"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`transition-all ease-linear ${status === TimerStatus.RUNNING ? 'duration-1000' : 'duration-300'}`}
            />
          </svg>
      </div>

      {/* Header Info */}
      <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-20">
        <div className="flex flex-col">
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

      {/* Main Timer Display */}
      <div className="z-10 flex flex-col items-center justify-center select-none cursor-default relative">
        <span 
          className="text-[30vw] leading-none font-black font-mono tracking-tighter tabular-nums relative z-10"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {timeLeft}
        </span>
        
        {/* Status Message */}
        <div className="h-12 mt-4 relative z-10">
            {isFinished && (
                <span className="text-4xl font-bold uppercase tracking-widest animate-pulse text-red-600">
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