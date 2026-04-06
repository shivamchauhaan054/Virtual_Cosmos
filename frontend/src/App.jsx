import React, { useState, useEffect } from 'react';
import Canvas from './components/Canvas';
import Chat from './components/Chat';
import UIOverlay from './components/UIOverlay';
import PlayerLabelLayer from './components/PlayerLabelLayer';
import useGameStore from './store/gameStore';
import { Rocket, Monitor, Globe, Users, Orbit, Sparkles } from 'lucide-react';

const GameContainer = ({ username }) => {
  const connected = useGameStore(state => state.connected);
  const connect = useGameStore(state => state.connect);
  const disconnect = useGameStore(state => state.disconnect);
  const joinGame = useGameStore(state => state.joinGame);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  useEffect(() => {
    if (connected) {
      joinGame(username);
    }
  }, [connected, username, joinGame]);

  return (
    <div className="relative w-full h-full bg-cosmos-dark overflow-hidden">
      <Canvas username={username} />
      <PlayerLabelLayer />
      <Chat />
      <UIOverlay username={username} />
      
      {/* HUD & Connection Screens */}
      {!connected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl transition-all duration-1000">
          <div className="text-center animate-in fade-in zoom-in duration-1000">
            <Orbit className="w-16 h-16 text-cosmos-primary mx-auto mb-6 animate-spin-slow" />
            <h2 className="text-3xl font-black tracking-tighter uppercase whitespace-nowrap text-transparent bg-clip-text bg-gradient-to-tr from-cosmos-primary to-cosmos-secondary">
              Synchronizing with Cosmos...
            </h2>
            <div className="mt-4 flex justify-center gap-1">
               <div className="w-1.5 h-1.5 rounded-full bg-cosmos-primary animate-bounce delay-0" />
               <div className="w-1.5 h-1.5 rounded-full bg-cosmos-primary animate-bounce delay-150" />
               <div className="w-1.5 h-1.5 rounded-full bg-cosmos-primary animate-bounce delay-300" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const App = () => {
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);

  if (!isJoined) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-cosmos-dark relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="nebula-glow top-1/4 left-1/4 w-[500px] h-[500px] bg-cosmos-primary animate-pulse-slow" />
        <div className="nebula-glow bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cosmos-secondary animate-pulse-slow delay-1000" />
        
        <div className="glass-panel p-10 w-full max-w-lg shadow-[0_0_100px_rgba(139,92,246,0.1)] relative z-10 animate-in fade-in zoom-in duration-700">
          <div className="mb-10 text-center relative">
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-cosmos-primary/10 rounded-full blur-xl animate-pulse" />
            <Monitor className="w-16 h-16 text-cosmos-primary mx-auto mb-6 relative z-10 animate-float" />
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-cosmos-secondary" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Protocol v2.0 // Deep Space</span>
            </div>
            <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-cosmos-secondary leading-tight uppercase">
              Virtual<br />Cosmos
            </h1>
          </div>
          
          <form 
            onSubmit={(e) => { e.preventDefault(); if (username.trim()) setIsJoined(true); }}
            className="flex flex-col gap-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                  Authentication Identity
                </label>
                <div className="text-[10px] font-black text-cosmos-primary flex items-center gap-1 uppercase tracking-widest">
                   <Orbit className="w-2.5 h-2.5" /> Sector 0
                </div>
              </div>
              <input
                type="text"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="INPUT NODE NAME"
                className="glass-input text-center text-xl font-bold tracking-widest placeholder:text-white/10 uppercase"
              />
            </div>
            
            <button
              type="submit"
              disabled={!username.trim()}
              className="neon-button py-5 text-lg flex items-center justify-center gap-3 group relative overflow-hidden"
            >
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
              <span className="relative z-10">INITIALIZE INTERFACE</span>
              <Rocket className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform relative z-10" />
            </button>
            
            <p className="text-center text-[9px] font-medium text-white/10 uppercase tracking-widest leading-relaxed">
              By connecting, you agree to the Interstellar Protocol.<br />
              Secure Link Established via Neural Bridge.
            </p>
          </form>
        </div>
      </div>
    );
  }

  return <GameContainer username={username} />;
};

export default App;
