import React from 'react';
import { X, Save } from 'lucide-react';
import { TimerConfig } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TimerConfig;
  onSave: (newConfig: TimerConfig) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onSave }) => {
  const [localConfig, setLocalConfig] = React.useState<TimerConfig>(config);

  React.useEffect(() => {
    setLocalConfig(config);
  }, [config, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    // Ensure startRound isn't higher than totalRounds
    const safeConfig = {
      ...localConfig,
      startRound: Math.min(localConfig.startRound, localConfig.totalRounds)
    };
    onSave(safeConfig);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 transform transition-all scale-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Game Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Time Per Round (seconds)
            </label>
            <input
              type="number"
              min="5"
              max="300"
              value={localConfig.durationSeconds}
              onChange={(e) => setLocalConfig({ ...localConfig, durationSeconds: Math.max(1, parseInt(e.target.value) || 0) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-lg font-mono text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Total Rounds
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={localConfig.totalRounds}
              onChange={(e) => setLocalConfig({ ...localConfig, totalRounds: Math.max(1, parseInt(e.target.value) || 0) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-lg font-mono text-gray-900"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Start Round / Current Round
            </label>
            <input
              type="number"
              min="1"
              max={localConfig.totalRounds}
              value={localConfig.startRound}
              onChange={(e) => setLocalConfig({ ...localConfig, startRound: Math.max(1, parseInt(e.target.value) || 1) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-lg font-mono text-gray-900"
            />
            <p className="text-xs text-gray-500 mt-1">
              Saving will reset the timer to this round.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-bold text-lg transition-colors shadow-lg hover:shadow-xl transform active:scale-95 duration-200"
          >
            <Save className="w-5 h-5" />
            Save & Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;