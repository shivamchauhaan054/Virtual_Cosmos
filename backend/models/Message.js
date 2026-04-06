const mongoose = require('mongoose');

// Message schema for persisting proximity chat history
const messageSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    index: true  // Index for fast roomId lookups
  },
  senderId: {
    type: String,
    required: true
  },
  senderUsername: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// TTL: auto-delete messages older than 7 days to keep DB clean
messageSchema.index({ timestamp: 1 }, { expireAfterSeconds: 604800 });

module.exports = mongoose.model('Message', messageSchema);
