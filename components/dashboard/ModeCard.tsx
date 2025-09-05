import React from 'react';
import { PanelConfig } from '../../types';

interface ModeCardProps {
  config: PanelConfig;
  onClick: () => void;
  className?: string;
  style?: React.CSSProperties;
}

const ModeCard: React.FC<ModeCardProps> = ({ config, onClick, className, style }) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <button
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={`group relative flex flex-col items-center justify-center text-center p-6 bg-slate-800/40 backdrop-blur-lg rounded-2xl border border-white/10
                 transform transition-all duration-300 hover:scale-[1.03] hover:border-white/20 hover:shadow-2xl hover:shadow-sky-500/10 ${className}`}
      style={style}
    >
      <div 
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: 'radial-gradient(400px at var(--mouse-x) var(--mouse-y), rgba(56, 189, 248, 0.15), transparent 80%)',
        }}
      />
      <div className="relative z-10 flex flex-col items-center h-full">
        <div className="flex items-center justify-center w-16 h-16 bg-sky-500/10 rounded-full mb-4 border border-sky-500/20 transition-colors duration-300 group-hover:bg-sky-500/20">
          <config.Icon className="w-8 h-8 text-sky-400" />
        </div>
        <h3 className="font-bold text-lg text-slate-100">{config.title}</h3>
        <p className="text-sm text-slate-400 mt-1 flex-grow">{config.description}</p>
      </div>
    </button>
  );
};

export default ModeCard;