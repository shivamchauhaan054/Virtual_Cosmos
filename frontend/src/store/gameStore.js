import { create } from 'zustand';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

const useGameStore = create((set, get) => ({
  socket: null,
  connected: false,
  players: [],
  nearbyPlayers: [],
  messages: [],
  typingUsers: {}, // { userId: username } for currently typing users
  camera: { x: 0, y: 0 }, // Camera translation state

  setCamera: (camera) => set({ camera }),

  connect: () => {
    if (get().socket) return; // Prevent duplicate connections (React StrictMode safe)

    const socket = io(SERVER_URL);
    // Store socket immediately so the duplicate guard works before 'connect' fires
    set({ socket });

    socket.on('connect', () => {
      set({ connected: true });
      console.log('[Socket] Connected:', socket.id);
    });

    socket.on('players:update', (updatedPlayers) => {
      set({ players: updatedPlayers });
    });

    // Individual player movement — avoids sending full player list on every move
    socket.on('player:moved', ({ id, position }) => {
      set((state) => ({
        players: state.players.map(p => p.id === id ? { ...p, position } : p)
      }));
    });

    socket.on('proximity:update', (nearbyIds) => {
      if (nearbyIds.length === 0) {
        // Connection terminated — clear chat and typing state
        set({ nearbyPlayers: [], messages: [], typingUsers: {} });
      } else {
        set({ nearbyPlayers: nearbyIds });
      }
    });

    // Chat history received when entering proximity with a player
    socket.on('chat:history', (history) => {
      set({ messages: history });
    });

    socket.on('chat:receive', (msg) => {
      set((state) => ({
        // Deduplicate in case history and live event overlap
        messages: [...state.messages, msg].slice(-100)
      }));
    });

    // Typing indicator from a nearby user
    socket.on('typing:receive', ({ userId, username, isTyping }) => {
      set((state) => {
        const typingUsers = { ...state.typingUsers };
        if (isTyping) {
          typingUsers[userId] = username;
        } else {
          delete typingUsers[userId];
        }
        return { typingUsers };
      });
    });

    socket.on('disconnect', () => {
      set({ connected: false });
    });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      set({ socket: null, connected: false, players: [], nearbyPlayers: [], typingUsers: {} });
    }
  },

  joinGame: (username) => {
    const { socket } = get();
    if (socket) socket.emit('join', { username });
  },

  movePlayer: (position) => {
    const { socket } = get();
    if (socket) socket.emit('move', position);
  },

  sendMessage: (message, roomId) => {
    const { socket } = get();
    if (socket) socket.emit('chat:send', { message, roomId });
  },

  startTyping: (roomId) => {
    const { socket } = get();
    if (socket && roomId) socket.emit('typing:start', { roomId });
  },

  stopTyping: (roomId) => {
    const { socket } = get();
    if (socket && roomId) socket.emit('typing:stop', { roomId });
  }
}));

export default useGameStore;
