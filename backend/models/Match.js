const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  matchedAt: {
    type: Date,
    default: Date.now
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: new Map()
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
matchSchema.index({ users: 1 });
matchSchema.index({ lastActivity: -1 });
matchSchema.index({ matchedAt: -1 });
matchSchema.index({ isActive: 1, lastActivity: -1 });

// Ensure only two users per match
matchSchema.pre('save', function(next) {
  if (this.users.length !== 2) {
    return next(new Error('A match must have exactly 2 users'));
  }
  next();
});

// Static method to find match between two users
matchSchema.statics.findBetweenUsers = async function(userId1, userId2) {
  return this.findOne({
    users: { $all: [userId1, userId2] },
    isActive: true
  }).populate('users', 'name photos lastActive isOnline')
    .populate('lastMessage');
};

// Static method to get all matches for a user
matchSchema.statics.getUserMatches = async function(userId, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  
  return this.find({
    users: userId,
    isActive: true
  })
  .populate('users', 'name age photos bio location lastActive isOnline isVerified')
  .populate('lastMessage')
  .sort({ lastActivity: -1 })
  .skip(skip)
  .limit(limit);
};

// Method to get the other user in the match
matchSchema.methods.getOtherUser = function(currentUserId) {
  return this.users.find(user => user._id.toString() !== currentUserId.toString());
};

// Method to update last activity
matchSchema.methods.updateActivity = async function() {
  this.lastActivity = new Date();
  return this.save();
};

// Method to increment unread count for a user
matchSchema.methods.incrementUnreadCount = async function(userId) {
  const currentCount = this.unreadCount.get(userId.toString()) || 0;
  this.unreadCount.set(userId.toString(), currentCount + 1);
  return this.save();
};

// Method to reset unread count for a user
matchSchema.methods.resetUnreadCount = async function(userId) {
  this.unreadCount.set(userId.toString(), 0);
  return this.save();
};

module.exports = mongoose.model('Match', matchSchema);