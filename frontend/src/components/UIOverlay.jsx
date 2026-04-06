import React from 'react';
import { Globe, Users, Cpu, Radio } from 'lucide-react';
import useGameStore from '../store/gameStore';

const UIOverlay = ({ username }) => {
  const connected = useGameStore(state => state.connected);
  const players = useGameStore(state => state.players);
  const nearbyPlayers = useGameStore(state => state.nearbyPlayers);

  return (
    <div className="fixed inset-0 pointer-events-none z-30 p-6 flex flex-col justify-between">
      {/* Top Section */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="glass-panel px-4 py-2.5 flex items-center gap-3 border-l-4 border-l-cosmos-primary">
            <Globe className="w-4 h-4 text-cosmos-primary animate-pulse" />
            <span className="text-sm font-black tracking-tighter uppercase whitespace-nowrap">
              Virtual Cosmos <span className="text-white/20 ml-1">v2.0</span>
            </span>
          </div>
          
          <div className="flex gap-2 text-[10px] font-bold uppercase tracking-widest">
            <div className="glass-panel px-4 py-2 flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'bg-red-400'} animate-pulse`} />
              <span>{connected ? 'Sync: Stable' : 'Sync: Lost'}</span>
            </div>
            
            <div className="glass-panel px-4 py-2 flex items-center gap-3">
              <Users className="w-3.5 h-3.5 text-cosmos-secondary" />
              <span>Nodes: {players.length}</span>
            </div>
          </div>
        </div>

        <div className="glass-panel px-4 py-3 flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Active Identity</span>
            <span className="text-sm font-bold text-cosmos-secondary">{username}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cosmos-primary to-cosmos-secondary p-[2px]">
            <div className="w-full h-full rounded-full bg-cosmos-dark flex items-center justify-center font-black text-xs">
              {username.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex justify-between items-end">
        <div className="glass-panel px-5 py-4 flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="flex items-center gap-2 mb-1">
            <Cpu className="w-3 h-3 text-white/40" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Navigation Systems</span>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cosmos-primary" />
              <span className="text-[11px] font-medium text-white/70 tracking-wide">W A S D</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cosmos-secondary" />
              <span className="text-[11px] font-medium text-white/70 tracking-wide">ARROWS</span>
            </div>
          </div>
        </div>

        {nearbyPlayers.length > 0 && (
          <div className="glass-panel px-4 py-2 mb-2 flex items-center gap-3 border-r-4 border-r-cosmos-secondary animate-in fade-in zoom-in duration-500">
            <Radio className="w-4 h-4 text-cosmos-secondary animate-bounce" />
            <span className="text-[10px] font-black uppercase tracking-widest">
              Proximity Alert: {nearbyPlayers.length} Node(s) Detected
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default UIOverlay;
