import React from 'react';
import useGameStore from '../store/gameStore';

const PlayerLabelLayer = () => {
  const players = useGameStore(state => state.players);
  const typingUsers = useGameStore(state => state.typingUsers);
  const socket = useGameStore(state => state.socket);
  const camera = useGameStore(state => state.camera);

  if (!socket) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
      {players.map(player => {
        // Calculate screen coordinates based on world position and camera translation
        const screenX = player.position.x + camera.x;
        const screenY = player.position.y + camera.y;

        const isMe = player.id === socket.id;
        const isTyping = !!typingUsers[player.id];

        return (
          <div
            key={player.id}
            className="absolute left-0 top-0 transition-opacity duration-300 transform-gpu"
            style={{ 
              transform: `translate3d(${screenX}px, ${screenY}px, 0)`,
              willChange: 'transform'
            }}
          >
            <div className="flex flex-col items-center -translate-y-16 animate-in slide-in-from-bottom-2 duration-500">
              {isTyping && (
                <div className="bg-cosmos-primary/30 backdrop-blur-sm px-2 py-1 rounded-lg mb-2 flex gap-1 animate-pulse border border-white/10">
                  <span className="w-1 h-1 bg-white rounded-full" />
                  <span className="w-1 h-1 bg-white rounded-full opacity-60" />
                  <span className="w-1 h-1 bg-white rounded-full opacity-30" />
                </div>
              )}
              
              <div className={`px-3 py-1 rounded-full whitespace-nowrap font-bold text-[11px] uppercase tracking-widest shadow-2xl transition-all duration-300 border-t border-white/20
                ${isMe ? 'bg-cosmos-primary/40 text-white' : 'bg-black/60 text-white/70'}
              `}>
                {player.username}
                {isMe && <span className="ml-1.5 opacity-40 font-black">YOU</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PlayerLabelLayer;
