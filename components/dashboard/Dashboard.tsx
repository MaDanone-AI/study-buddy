import React from 'react';
import { PanelConfig, LearningMode } from '../../types';
import ModeCard from './ModeCard';
import { SparklesIcon } from '../common/Icon';

interface DashboardProps {
  configs: PanelConfig[];
  onModeSelect: (mode: LearningMode) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ configs, onModeSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-8 animate-page-slide-in-left">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center bg-sky-500/10 text-sky-400 rounded-full p-3 mb-4">
          <SparklesIcon className="w-8 h-8" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">
          Celestial Learning Hub
        </h1>
        <p className="mt-3 text-lg text-slate-400 max-w-2xl mx-auto">
          Your intelligent partner for accelerated learning. Choose a tool to begin your journey.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        {configs.map((config, index) => (
          <ModeCard 
            key={config.mode} 
            config={config} 
            onClick={() => onModeSelect(config.mode)}
            className="animate-slide-in-up opacity-0"
            style={{ animationDelay: `${index * 100}ms` }}
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;