const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'gif', 'system'],
    default: 'text'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  editedAt: {
    type: Date
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for efficient queries
messageSchema.index({ match: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ match: 1, isRead: 1 });

// Static method to get messages for a match
messageSchema.statics.getMatchMessages = async function(matchId, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return this.find({
    match: matchId,
    isDeleted: false
  })
  .populate('sender', 'name photos')
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limit);
};

// Static method to mark messages as read
messageSchema.statics.markAsRead = async function(matchId, userId) {
  const result = await this.updateMany(
    {
      match: matchId,
      sender: { $ne: userId },
      isRead: false
    },
    {
      isRead: true,
      readAt: new Date()
    }
  );
  
  return result;
};

// Static method to get unread message count for a user
messageSchema.statics.getUnreadCount = async function(userId) {
  // Get all matches for the user
  const Match = mongoose.model('Match');
  const matches = await Match.find({ users: userId, isActive: true });
  const matchIds = matches.map(match => match._id);
  
  return this.countDocuments({
    match: { $in: matchIds },
    sender: { $ne: userId },
    isRead: false,
    isDeleted: false
  });
};

// Method to soft delete message
messageSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Method to edit message
messageSchema.methods.editContent = async function(newContent) {
  this.content = newContent;
  this.editedAt = new Date();
  return this.save();
};

module.exports = mongoose.model('Message', messageSchema);