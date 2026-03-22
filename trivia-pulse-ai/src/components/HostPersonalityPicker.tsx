import React from 'react';
import { motion } from 'motion/react';
import { PERSONALITIES } from '../services/gemini';
import { User, Sparkles, Brain, Zap } from 'lucide-react';

interface Props {
  onSelect: (id: string) => void;
  selectedId: string | null;
}

export const HostPersonalityPicker: React.FC<Props> = ({ onSelect, selectedId }) => {
  const getIcon = (id: string) => {
    switch (id) {
      case 'hype': return <Zap className="w-6 h-6" />;
      case 'professor': return <Brain className="w-6 h-6" />;
      case 'robot': return <Sparkles className="w-6 h-6" />;
      case 'zen': return <User className="w-6 h-6" />;
      default: return <Sparkles className="w-6 h-6" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl">
      {PERSONALITIES.map((p) => (
        <motion.button
          key={p.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(p.id)}
          className={`p-6 rounded-2xl border-2 transition-all text-left flex gap-4 items-start ${
            selectedId === p.id 
              ? 'bg-indigo-500/20 border-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.3)]' 
              : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          <div className={`p-3 rounded-xl ${selectedId === p.id ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}>
            {getIcon(p.id)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">{p.name}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{p.description}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
};
