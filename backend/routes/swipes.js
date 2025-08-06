const express = require('express');
const { body, validationResult } = require('express-validator');
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/swipes
// @desc    Record a swipe (like or dislike)
// @access  Private
router.post('/', authMiddleware, [
  body('swiped').isMongoId(),
  body('isLike').isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { swiped, isLike } = req.body;
    const swiper = req.user._id;

    // Check if user is trying to swipe on themselves
    if (swiper.toString() === swiped) {
      return res.status(400).json({ message: 'Cannot swipe on yourself' });
    }

    // Check if swiped user exists
    const swipedUser = await User.findById(swiped);
    if (!swipedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already swiped on this user
    const existingSwipe = await Swipe.findOne({ swiper, swiped });
    if (existingSwipe) {
      return res.status(400).json({ message: 'Already swiped on this user' });
    }

    // Create new swipe
    const newSwipe = new Swipe({
      swiper,
      swiped,
      isLike
    });

    await newSwipe.save();

    let isMatch = false;
    let match = null;

    // If it's a like, check for mutual like (match)
    if (isLike) {
      const mutualSwipe = await Swipe.findOne({ 
        swiper: swiped, 
        swiped: swiper, 
        isLike: true 
      });

      if (mutualSwipe) {
        // Create a match
        match = new Match({
          users: [swiper, swiped],
          matchedAt: new Date(),
          lastActivity: new Date()
        });

        await match.save();
        
        // Populate match with user data
        await match.populate('users', 'name age photos bio location interests lastActive isOnline isVerified');
        
        isMatch = true;

        // TODO: Send push notifications to both users about the match
        console.log(`New match created between ${req.user.name} and ${swipedUser.name}`);
      }
    }

    res.json({
      message: 'Swipe recorded successfully',
      swipe: newSwipe,
      isMatch,
      match: isMatch ? match : null
    });
  } catch (error) {
    console.error('Swipe error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/swipes/history
// @desc    Get user's swipe history
// @access  Private
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const swipes = await Swipe.find({ swiper: req.user._id })
      .populate('swiped', 'name age photos bio location')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Swipe.countDocuments({ swiper: req.user._id });

    res.json({
      swipes,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get swipe history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/swipes/likes-received
// @desc    Get users who liked the current user
// @access  Private
router.get('/likes-received', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Find users who liked the current user
    const likes = await Swipe.find({ 
      swiped: req.user._id, 
      isLike: true 
    })
    .populate('swiper', 'name age photos bio location interests lastActive isOnline isVerified')
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(limit);

    // Check which ones the current user has already swiped on
    const likerIds = likes.map(like => like.swiper._id);
    const userSwipes = await Swipe.find({
      swiper: req.user._id,
      swiped: { $in: likerIds }
    });

    const swipeMap = new Map();
    userSwipes.forEach(swipe => {
      swipeMap.set(swipe.swiped.toString(), swipe.isLike);
    });

    // Add swipe status to each liker
    const likesWithStatus = likes.map(like => ({
      ...like.toObject(),
      hasSwipedBack: swipeMap.has(like.swiper._id.toString()),
      swipedBack: swipeMap.get(like.swiper._id.toString()) || null
    }));

    const total = await Swipe.countDocuments({ 
      swiped: req.user._id, 
      isLike: true 
    });

    res.json({
      likes: likesWithStatus,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get likes received error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/swipes/stats
// @desc    Get swipe statistics for user
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get swipe counts
    const totalSwipes = await Swipe.countDocuments({ swiper: userId });
    const totalLikes = await Swipe.countDocuments({ swiper: userId, isLike: true });
    const totalPasses = await Swipe.countDocuments({ swiper: userId, isLike: false });
    
    // Get likes received
    const likesReceived = await Swipe.countDocuments({ swiped: userId, isLike: true });
    
    // Get matches count
    const matchesCount = await Match.countDocuments({ 
      users: userId, 
      isActive: true 
    });

    // Calculate like rate
    const likeRate = totalSwipes > 0 ? Math.round((totalLikes / totalSwipes) * 100) : 0;

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentSwipes = await Swipe.countDocuments({
      swiper: userId,
      timestamp: { $gte: sevenDaysAgo }
    });

    const recentMatches = await Match.countDocuments({
      users: userId,
      matchedAt: { $gte: sevenDaysAgo }
    });

    res.json({
      stats: {
        totalSwipes,
        totalLikes,
        totalPasses,
        likesReceived,
        matchesCount,
        likeRate,
        recentActivity: {
          swipes: recentSwipes,
          matches: recentMatches
        },
        profileViews: req.user.profileViews || 0
      }
    });
  } catch (error) {
    console.error('Get swipe stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/swipes/:swipeId
// @desc    Undo a swipe (premium feature)
// @access  Private
router.delete('/:swipeId', authMiddleware, async (req, res) => {
  try {
    const swipe = await Swipe.findOne({
      _id: req.params.swipeId,
      swiper: req.user._id
    });

    if (!swipe) {
      return res.status(404).json({ message: 'Swipe not found' });
    }

    // Check if user has premium (in a real app)
    if (!req.user.isPremium) {
      return res.status(403).json({ 
        message: 'Premium subscription required to undo swipes' 
      });
    }

    // If this was a like that created a match, we need to handle the match
    if (swipe.isLike) {
      const match = await Match.findOne({
        users: { $all: [req.user._id, swipe.swiped] },
        isActive: true
      });

      if (match) {
        // Check if the other user also liked back
        const otherUserSwipe = await Swipe.findOne({
          swiper: swipe.swiped,
          swiped: req.user._id,
          isLike: true
        });

        if (otherUserSwipe) {
          // Deactivate the match instead of deleting it
          match.isActive = false;
          await match.save();
        }
      }
    }

    // Delete the swipe
    await Swipe.findByIdAndDelete(req.params.swipeId);

    res.json({
      message: 'Swipe undone successfully'
    });
  } catch (error) {
    console.error('Undo swipe error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;