import React, { useState, useRef, useEffect } from 'react';
import useGameStore from '../store/gameStore';
import { Send, MessageCircle, X, ChevronRight, Hash } from 'lucide-react';

const ChatMessage = ({ msg, isMe }) => (
  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} mb-4 animate-in slide-in-from-${isMe ? 'right' : 'left'}-4 duration-300`}>
    <div className="flex items-center gap-2 mb-1 px-1">
      <span className="text-[9px] font-black uppercase tracking-widest text-white/30">
        {isMe ? 'YOU' : msg.sender}
      </span>
      <span className="text-[9px] font-medium text-white/10 tracking-tighter">
        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
    <div className={`px-4 py-2.5 rounded-2xl text-xs max-w-[85%] break-words shadow-xl border border-white/5
      ${isMe 
        ? 'bg-gradient-to-br from-cosmos-primary to-indigo-600 text-white rounded-tr-none' 
        : 'glass-panel text-white/90 rounded-tl-none border-l-2 border-l-cosmos-secondary'
      }
    `}>
      {msg.message}
    </div>
  </div>
);

const Chat = () => {
  const messages = useGameStore(state => state.messages);
  const sendMessage = useGameStore(state => state.sendMessage);
  const startTyping = useGameStore(state => state.startTyping);
  const stopTyping = useGameStore(state => state.stopTyping);
  const typingUsers = useGameStore(state => state.typingUsers);
  const nearbyPlayers = useGameStore(state => state.nearbyPlayers);
  const socket = useGameStore(state => state.socket);
  
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const scrollRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const isChatEnabled = nearbyPlayers.length > 0;
  
  const getRoomId = () => {
    if (!socket || nearbyPlayers.length === 0) return null;
    const otherId = nearbyPlayers[0];
    return [socket.id, otherId].sort().join('-');
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, typingUsers]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInput(value);

    if (!isChatEnabled) return;

    const roomId = getRoomId();
    if (!roomId) return;

    startTyping(roomId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(roomId);
    }, 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || !isChatEnabled || !socket) return;

    const roomId = getRoomId();
    if (!roomId) return;
    
    sendMessage(input.trim(), roomId);
    setInput('');
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    stopTyping(roomId);
  };

  if (!isChatEnabled) return null;

  const typingArray = Object.values(typingUsers).filter(username => username !== socket.username);

  return (
    <div className={`fixed bottom-0 right-0 z-40 p-6 flex flex-col items-end transition-all duration-700 ease-in-out
      ${isOpen ? 'w-[360px] h-full translate-x-0 opacity-100' : 'w-12 h-12 translate-x-4 opacity-0 pointer-events-none'}
    `}>
      <div className="w-full h-full glass-panel flex flex-col overflow-hidden animate-in slide-in-from-right-8 duration-700">
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-white/10 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cosmos-primary/20 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-cosmos-primary" />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-widest">Interstellar Link</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1 h-1 rounded-full bg-green-400 shadow-[0_0_5px_rgba(74,222,128,0.5)] animate-pulse" />
                <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Secure Room</span>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center transition-colors group"
          >
            <X className="w-4 h-4 text-white/20 group-hover:text-white" />
          </button>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6 space-y-2 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-white/20 select-none opacity-40">
              <Hash className="w-6 h-6 border rounded-full p-1 border-dashed border-white/20" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-center max-w-[150px]">
                Initiate Signal Within Proximity Sector
              </span>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <ChatMessage key={msg.timestamp || idx} msg={msg} isMe={msg.senderId === socket.id || msg.sender === useGameStore.getState().username} />
            ))
          )}
          
          {typingArray.length > 0 && (
            <div className="flex items-center gap-2 text-white/30 text-[9px] font-black uppercase tracking-widest animate-pulse p-1">
              <div className="flex gap-1.5">
                <span className="w-1 h-1 bg-cosmos-secondary rounded-full" />
                <span className="w-1 h-1 bg-cosmos-secondary rounded-full opacity-60" />
                <span className="w-1 h-1 bg-cosmos-secondary rounded-full opacity-30" />
              </div>
              Node Transmitting...
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 bg-white/5">
          <div className="relative group">
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              disabled={!isChatEnabled}
              placeholder="Transmit signal..."
              className="w-full glass-input pr-12 focus:border-cosmos-secondary leading-relaxed tracking-wide text-xs h-10"
            />
            <button 
              type="submit"
              disabled={!isChatEnabled || !input.trim()}
              className="absolute right-1 top-1 bottom-1 w-10 bg-cosmos-secondary/10 hover:bg-cosmos-secondary/20 rounded-lg flex items-center justify-center transition-all group-hover:scale-105 active:scale-95 disabled:opacity-0"
            >
              <Send className="w-3.5 h-3.5 text-cosmos-secondary" />
            </button>
          </div>
        </form>
      </div>

      {/* Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 glass-panel hover:border-cosmos-primary flex items-center justify-center transition-all animate-bounce pointer-events-auto"
        >
          <ChevronRight className="w-5 h-5 text-cosmos-primary" />
        </button>
      )}
    </div>
  );
};

export default Chat;
