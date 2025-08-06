const mongoose = require('mongoose');

const swipeSchema = new mongoose.Schema({
  swiper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  swiped: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isLike: {
    type: Boolean,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate swipes and optimize queries
swipeSchema.index({ swiper: 1, swiped: 1 }, { unique: true });
swipeSchema.index({ swiped: 1, isLike: 1 });
swipeSchema.index({ timestamp: -1 });

// Static method to check if users have swiped on each other
swipeSchema.statics.checkMutualLike = async function(userId1, userId2) {
  const swipe1 = await this.findOne({ swiper: userId1, swiped: userId2, isLike: true });
  const swipe2 = await this.findOne({ swiper: userId2, swiped: userId1, isLike: true });
  
  return swipe1 && swipe2;
};

// Static method to get swipe history for a user
swipeSchema.statics.getSwipeHistory = async function(userId, limit = 100) {
  return this.find({ swiper: userId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .populate('swiped', 'name photos');
};

// Static method to get users who liked a specific user
swipeSchema.statics.getUsersWhoLiked = async function(userId) {
  return this.find({ swiped: userId, isLike: true })
    .populate('swiper', 'name age photos bio location interests')
    .sort({ timestamp: -1 });
};

module.exports = mongoose.model('Swipe', swipeSchema);