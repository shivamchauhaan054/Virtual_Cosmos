const User = require('../models/User');
const Message = require('../models/Message');
const { calculateDistance } = require('../utils/distance');

const RADIUS = Number(process.env.PROXIMITY_RADIUS) || 100;
const HISTORY_LIMIT = 20; // max messages to fetch per room

const socketManager = (io) => {
  // In-memory player state for performance
  const players = new Map();

  io.on('connection', (socket) => {
    console.log(`[+] User connected: ${socket.id}`);

    // ─── JOIN ─────────────────────────────────────────────
    socket.on('join', async ({ username }) => {
      if (!username || typeof username !== 'string') return;

      const player = {
        id: socket.id,
        username: username.trim(),
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(username.trim())}`,
        position: { x: Math.random() * 800, y: Math.random() * 600 },
        nearby: []
      };

      players.set(socket.id, player);

      try {
        await User.findOneAndUpdate(
          { userId: socket.id },
          { username: player.username, position: player.position },
          { upsert: true, new: true }
        );
      } catch (err) {
        console.error('DB join error:', err.message);
      }

      io.emit('players:update', Array.from(players.values()));
    });

    // ─── MOVE ─────────────────────────────────────────────
    socket.on('move', (position) => {
      if (!position || typeof position.x !== 'number' || typeof position.y !== 'number') return;

      const player = players.get(socket.id);
      if (!player) return;

      player.position = position;
      socket.broadcast.emit('player:moved', { id: socket.id, position });
      updateProximity(socket);
    });

    // ─── CHAT ─────────────────────────────────────────────
    socket.on('chat:send', async ({ message, roomId }) => {
      if (!roomId || !message || typeof message !== 'string') return;

      const player = players.get(socket.id);
      if (!player) return;

      const trimmed = message.trim().slice(0, 500);
      if (!trimmed) return;

      // Save to MongoDB before emitting (ensures history is accurate)
      try {
        await Message.create({
          roomId,
          senderId: socket.id,
          senderUsername: player.username,
          message: trimmed
        });
      } catch (err) {
        console.error('DB message save error:', err.message);
      }

      // Emit to all sockets in the proximity room
      io.to(roomId).emit('chat:receive', {
        sender: player.username,
        message: trimmed,
        timestamp: new Date()
      });
    });

    // ─── TYPING ───────────────────────────────────────────
    socket.on('typing:start', ({ roomId }) => {
      if (!roomId) return;
      const player = players.get(socket.id);
      if (!player) return;

      // Forward typing event to the room (excludes sender)
      socket.to(roomId).emit('typing:receive', {
        userId: socket.id,
        username: player.username,
        isTyping: true
      });
    });

    socket.on('typing:stop', ({ roomId }) => {
      if (!roomId) return;
      const player = players.get(socket.id);
      if (!player) return;

      socket.to(roomId).emit('typing:receive', {
        userId: socket.id,
        username: player.username,
        isTyping: false
      });
    });

    // ─── DISCONNECT ───────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`[-] User disconnected: ${socket.id}`);
      players.delete(socket.id);

      try {
        await User.findOneAndDelete({ userId: socket.id });
      } catch (err) {
        console.error('DB disconnect error:', err.message);
      }

      io.emit('players:update', Array.from(players.values()));
    });

    // ─── PROXIMITY ────────────────────────────────────────
    const updateProximity = async (socket) => {
      const currentPlayer = players.get(socket.id);
      if (!currentPlayer) return;

      const previousNearby = currentPlayer.nearby || [];
      const newNearby = [];
      const roomsToJoin = [];
      const roomsToLeave = [];

      players.forEach((otherPlayer, otherId) => {
        if (otherId === socket.id) return;

        const distance = calculateDistance(currentPlayer.position, otherPlayer.position);
        const isNearbyNow = distance < RADIUS;
        const wasNearby = previousNearby.includes(otherId);

        if (isNearbyNow) {
          newNearby.push(otherId);
          if (!wasNearby) roomsToJoin.push(otherId);
        } else {
          if (wasNearby) roomsToLeave.push(otherId);
        }
      });

      if (roomsToJoin.length === 0 && roomsToLeave.length === 0) return;

      // Handle new proximity connections
      for (const otherId of roomsToJoin) {
        const roomId = [socket.id, otherId].sort().join('-');
        const otherSocket = io.sockets.sockets.get(otherId);

        socket.join(roomId);
        otherSocket?.join(roomId);

        // Update OTHER player's nearby list
        const otherPlayer = players.get(otherId);
        if (otherPlayer && !otherPlayer.nearby.includes(socket.id)) {
          otherPlayer.nearby = [...otherPlayer.nearby, socket.id];
          otherSocket?.emit('proximity:update', otherPlayer.nearby);
        }

        // Fetch and send chat history to BOTH players in the room
        try {
          const history = await Message.find({ roomId })
            .sort({ timestamp: -1 })
            .limit(HISTORY_LIMIT)
            .lean();

          const formatted = history.reverse().map(m => ({
            sender: m.senderUsername,
            message: m.message,
            timestamp: m.timestamp
          }));

          socket.emit('chat:history', formatted);
          otherSocket?.emit('chat:history', formatted);
        } catch (err) {
          console.error('DB history fetch error:', err.message);
        }
      }

      // Handle proximity disconnections
      for (const otherId of roomsToLeave) {
        const roomId = [socket.id, otherId].sort().join('-');
        const otherSocket = io.sockets.sockets.get(otherId);

        socket.leave(roomId);
        otherSocket?.leave(roomId);

        // Update OTHER player's nearby list
        const otherPlayer = players.get(otherId);
        if (otherPlayer && otherPlayer.nearby.includes(socket.id)) {
          otherPlayer.nearby = otherPlayer.nearby.filter(id => id !== socket.id);
          otherSocket?.emit('proximity:update', otherPlayer.nearby);
        }
      }

      currentPlayer.nearby = newNearby;
      socket.emit('proximity:update', newNearby);
    };
  });
};

module.exports = socketManager;
