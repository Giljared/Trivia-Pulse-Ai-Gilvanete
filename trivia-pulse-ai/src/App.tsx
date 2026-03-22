import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HostPersonalityPicker } from './components/HostPersonalityPicker';
import { TriviaGame } from './components/TriviaGame';
import { Trophy, Sparkles, Brain, Zap, User } from 'lucide-react';

export default function App() {
  const [selectedPersonality, setSelectedPersonality] = useState<string | null>(null);
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-indigo-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 container mx-auto px-4 py-12 min-h-screen flex flex-col">
        <AnimatePresence mode="wait">
          {!gameStarted ? (
            <motion.div 
              key="lobby"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center gap-12 text-center"
            >
              <div className="space-y-4">
                <motion.div 
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="inline-flex p-4 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 mb-4"
                >
                  <Trophy className="w-12 h-12 text-indigo-400" />
                </motion.div>
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-white uppercase italic">
                  Trivia <span className="text-indigo-500">Pulse</span>
                </h1>
                <p className="text-zinc-400 text-lg max-w-xl mx-auto">
                  Experience the next generation of trivia. Choose your AI host and test your knowledge in a real-time conversational battle.
                </p>
              </div>

              <div className="w-full flex flex-col items-center gap-8">
                <h2 className="text-xs uppercase font-bold tracking-[0.3em] text-zinc-500">Choose Your Host Personality</h2>
                <HostPersonalityPicker 
                  onSelect={setSelectedPersonality} 
                  selectedId={selectedPersonality} 
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!selectedPersonality}
                onClick={() => setGameStarted(true)}
                className={`px-12 py-6 rounded-3xl font-black text-2xl uppercase tracking-widest transition-all shadow-2xl ${
                  selectedPersonality 
                    ? 'bg-indigo-500 text-white shadow-indigo-500/40' 
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                Start Challenge
              </motion.button>
            </motion.div>
          ) : (
            <motion.div 
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col"
            >
              <div className="mb-8 flex justify-between items-center">
                <button 
                  onClick={() => setGameStarted(false)}
                  className="text-xs uppercase font-bold tracking-widest text-zinc-500 hover:text-white transition-colors"
                >
                  ← Back to Lobby
                </button>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                  <span className="text-xs uppercase font-bold tracking-widest text-indigo-400">Live Session Active</span>
                </div>
              </div>
              <TriviaGame personalityId={selectedPersonality!} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Meta */}
      <footer className="relative z-10 py-8 border-t border-white/5">
        <div className="container mx-auto px-4 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-zinc-600">
          <p>© 2026 TRIVIA PULSE AI SYSTEMS</p>
          <div className="flex gap-6">
            <span>POWERED BY GEMINI 2.5 LIVE</span>
            <span>SEARCH GROUNDED DATA</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
