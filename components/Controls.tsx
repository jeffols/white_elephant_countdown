import React from 'react';
import { Play, Pause, RotateCcw, Settings, ChevronRight, RotateCw, SkipForward } from 'lucide-react';
import { TimerStatus } from '../types';

interface ControlsProps {
  status: TimerStatus;
  onTogglePlay: () => void;
  onResetRound: () => void;
  onNextRound: () => void;
  onOpenSettings: () => void;
  isLastRound: boolean;
  inverted: boolean;
}

const Controls: React.FC<ControlsProps> = ({
  status,
  onTogglePlay,
  onResetRound,
  onNextRound,
  onOpenSettings,
  isLastRound,
  inverted
}) => {
  const isRunning = status === TimerStatus.RUNNING;
  const isFinished = status === TimerStatus.FINISHED;

  // Determine button styles based on inverted state
  const buttonBaseClass = "p-4 rounded-full transition-all duration-200 shadow-lg flex items-center justify-center";
  const primaryButtonClass = inverted 
    ? "bg-white text-red-600 hover:bg-gray-100" 
    : "bg-red-600 text-white hover:bg-red-700";
  
  const secondaryButtonClass = inverted
    ? "bg-red-700/50 text-white hover:bg-red-700/70"
    : "bg-gray-100 text-gray-700 hover:bg-gray-200";

  return (
    <div className={`fixed bottom-0 left-0 right-0 p-8 flex justify-center items-center gap-6 transition-opacity duration-300 ${isRunning ? 'opacity-30 hover:opacity-100' : 'opacity-100'}`}>
      
      {/* Settings (Left) */}
      <button
        onClick={onOpenSettings}
        className={`${buttonBaseClass} ${secondaryButtonClass} absolute left-8`}
        title="Settings"
      >
        <Settings className="w-6 h-6" />
      </button>

      {/* Main Controls (Center) */}
      <button
        onClick={onResetRound}
        className={`${buttonBaseClass} ${secondaryButtonClass}`}
        title="Reset Round"
      >
        <RotateCcw className="w-8 h-8" />
      </button>

      <button
        onClick={onTogglePlay}
        className={`${buttonBaseClass} ${primaryButtonClass} w-24 h-24 transform hover:scale-105 active:scale-95 shadow-xl`}
        title={isRunning ? "Pause" : "Start"}
      >
        {isRunning ? (
          <Pause className="w-10 h-10 fill-current" />
        ) : (
          <Play className="w-10 h-10 fill-current ml-1" />
        )}
      </button>

      {/* Next Round / Skip (Right of Center) */}
      {isFinished ? (
         !isLastRound ? (
            <button
              onClick={onNextRound}
              className={`${buttonBaseClass} ${primaryButtonClass} animate-bounce`}
              title="Next Round"
            >
              <ChevronRight className="w-8 h-8" />
            </button>
         ) : (
            <button
                onClick={onNextRound} // This will trigger a reset to round 1 via parent logic if implemented
                className={`${buttonBaseClass} ${secondaryButtonClass}`}
                title="Start Over"
            >
                <RotateCw className="w-8 h-8" />
            </button>
         )
      ) : (
        <button
          onClick={onNextRound}
          className={`${buttonBaseClass} ${secondaryButtonClass} opacity-50 hover:opacity-100`}
          title="Skip to Next Round"
        >
          <SkipForward className="w-8 h-8" />
        </button>
      )}

    </div>
  );
};

export default Controls;