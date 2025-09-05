import React, { useState, useRef, useEffect } from 'react';
import { Persona } from '../../types';
import { personaList, personaConfigs } from '../../config/personaConfig';
import { UserCircleIcon, ChevronDownIcon } from '../common/Icon';

interface PersonaSelectorProps {
  activePersona: Persona;
  onPersonaChange: (persona: Persona) => void;
  disabled: boolean;
}

const PersonaSelector: React.FC<PersonaSelectorProps> = ({ activePersona, onPersonaChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const activeConfig = personaConfigs[activePersona];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const handleSelect = (persona: Persona) => {
    onPersonaChange(persona);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="flex items-center gap-2 text-sm font-medium text-slate-300 bg-slate-700/60 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <UserCircleIcon className="w-5 h-5 text-sky-400" />
        <span>{activeConfig.name}</span>
        <ChevronDownIcon className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-64 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-20 animate-fade-in"
          role="listbox"
        >
          <ul className="p-1">
            {personaList.map(config => (
              <li key={config.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(config.id)}
                  className={`w-full flex items-start text-left p-2 rounded-md transition-colors ${activePersona === config.id ? 'bg-sky-500/10' : 'hover:bg-slate-700/50'}`}
                  role="option"
                  aria-selected={activePersona === config.id}
                >
                  <config.Icon className={`w-5 h-5 mt-0.5 mr-3 flex-shrink-0 ${activePersona === config.id ? 'text-sky-400' : 'text-slate-400'}`} />
                  <div>
                    <p className={`font-semibold text-sm ${activePersona === config.id ? 'text-sky-400' : 'text-slate-200'}`}>{config.name}</p>
                    <p className="text-xs text-slate-400">{config.description}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PersonaSelector;