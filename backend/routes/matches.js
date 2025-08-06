const express = require('express');
const Match = require('../models/Match');
const Message = require('../models/Message');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/matches
// @desc    Get all matches for the current user
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const matches = await Match.find({
      users: req.user._id,
      isActive: true
    })
    .populate('users', 'name age photos bio location lastActive isOnline isVerified')
    .populate('lastMessage')
    .sort({ lastActivity: -1 })
    .skip(skip)
    .limit(limit);

    // Add unread message count for each match
    const matchesWithUnread = await Promise.all(
      matches.map(async (match) => {
        const unreadCount = await Message.countDocuments({
          match: match._id,
          sender: { $ne: req.user._id },
          isRead: false,
          isDeleted: false
        });

        const matchObj = match.toObject();
        matchObj.unreadCount = unreadCount;
        
        // Get the other user in the match
        matchObj.otherUser = match.users.find(user => 
          user._id.toString() !== req.user._id.toString()
        );
        
        return matchObj;
      })
    );

    const total = await Match.countDocuments({
      users: req.user._id,
      isActive: true
    });

    res.json({
      matches: matchesWithUnread,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matches/:matchId
// @desc    Get specific match details
// @access  Private
router.get('/:matchId', authMiddleware, async (req, res) => {
  try {
    const match = await Match.findOne({
      _id: req.params.matchId,
      users: req.user._id,
      isActive: true
    })
    .populate('users', 'name age photos bio location interests lastActive isOnline isVerified')
    .populate('lastMessage');

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // Get unread message count
    const unreadCount = await Message.countDocuments({
      match: match._id,
      sender: { $ne: req.user._id },
      isRead: false,
      isDeleted: false
    });

    const matchObj = match.toObject();
    matchObj.unreadCount = unreadCount;
    
    // Get the other user in the match
    matchObj.otherUser = match.users.find(user => 
      user._id.toString() !== req.user._id.toString()
    );

    res.json({
      match: matchObj
    });
  } catch (error) {
    console.error('Get match details error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/matches/:matchId
// @desc    Unmatch (deactivate match)
// @access  Private
router.delete('/:matchId', authMiddleware, async (req, res) => {
  try {
    const match = await Match.findOne({
      _id: req.params.matchId,
      users: req.user._id,
      isActive: true
    });

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    // Deactivate the match instead of deleting it
    match.isActive = false;
    await match.save();

    // TODO: Notify the other user about the unmatch
    const otherUser = match.users.find(userId => 
      userId.toString() !== req.user._id.toString()
    );
    
    console.log(`User ${req.user.name} unmatched with user ${otherUser}`);

    res.json({
      message: 'Match removed successfully'
    });
  } catch (error) {
    console.error('Unmatch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/matches/stats
// @desc    Get match statistics
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;

    // Total matches
    const totalMatches = await Match.countDocuments({
      users: userId,
      isActive: true
    });

    // Recent matches (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentMatches = await Match.countDocuments({
      users: userId,
      matchedAt: { $gte: sevenDaysAgo },
      isActive: true
    });

    // Matches with messages
    const matchesWithMessages = await Match.countDocuments({
      users: userId,
      lastMessage: { $exists: true },
      isActive: true
    });

    // Total unread messages
    const matches = await Match.find({
      users: userId,
      isActive: true
    }).select('_id');

    const matchIds = matches.map(match => match._id);
    const totalUnreadMessages = await Message.countDocuments({
      match: { $in: matchIds },
      sender: { $ne: userId },
      isRead: false,
      isDeleted: false
    });

    // Response rate (matches with messages / total matches)
    const responseRate = totalMatches > 0 ? 
      Math.round((matchesWithMessages / totalMatches) * 100) : 0;

    res.json({
      stats: {
        totalMatches,
        recentMatches,
        matchesWithMessages,
        totalUnreadMessages,
        responseRate
      }
    });
  } catch (error) {
    console.error('Get match stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;