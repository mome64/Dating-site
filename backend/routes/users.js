const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Swipe = require('../models/Swipe');
const { authMiddleware } = require('../middleware/auth');
const { upload, handleUploadError, getFileUrl, deleteFile } = require('../middleware/upload');
const path = require('path');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get current user's profile
// @access  Private
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    res.json({
      user: req.user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authMiddleware, [
  body('name').optional().trim().isLength({ min: 1, max: 50 }),
  body('age').optional().isInt({ min: 18, max: 100 }),
  body('bio').optional().isLength({ max: 500 }),
  body('interests').optional().isArray(),
  body('location.address').optional().trim().isLength({ min: 1 }),
  body('location.coordinates').optional().isArray({ min: 2, max: 2 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { name, age, bio, interests, location, preferences } = req.body;
    const user = req.user;

    // Update fields if provided
    if (name !== undefined) user.name = name;
    if (age !== undefined) user.age = age;
    if (bio !== undefined) user.bio = bio;
    if (interests !== undefined) user.interests = interests;
    
    if (location) {
      if (location.address) user.location.address = location.address;
      if (location.coordinates) user.location.coordinates = location.coordinates;
    }
    
    if (preferences) {
      if (preferences.ageRange) user.preferences.ageRange = preferences.ageRange;
      if (preferences.maxDistance) user.preferences.maxDistance = preferences.maxDistance;
      if (preferences.interestedIn) user.preferences.interestedIn = preferences.interestedIn;
    }

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/photos
// @desc    Upload user photos
// @access  Private
router.post('/photos', authMiddleware, upload.array('photos', 9), handleUploadError, async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const user = req.user;
    const newPhotos = [];

    // Process uploaded files
    for (const file of req.files) {
      const photoUrl = getFileUrl(req, file.filename);
      const isProfile = user.photos.length === 0; // First photo is profile photo
      
      const photo = {
        url: photoUrl,
        isProfile: isProfile,
        uploadedAt: new Date()
      };
      
      user.photos.push(photo);
      newPhotos.push(photo);
    }

    await user.save();

    res.json({
      message: 'Photos uploaded successfully',
      photos: newPhotos,
      totalPhotos: user.photos.length
    });
  } catch (error) {
    console.error('Photo upload error:', error);
    res.status(500).json({ message: 'Server error during photo upload' });
  }
});

// @route   DELETE /api/users/photos/:photoId
// @desc    Delete a user photo
// @access  Private
router.delete('/photos/:photoId', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const photoId = req.params.photoId;
    
    const photoIndex = user.photos.findIndex(photo => photo._id.toString() === photoId);
    
    if (photoIndex === -1) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const photo = user.photos[photoIndex];
    
    // Delete file from filesystem
    const filename = path.basename(photo.url);
    const filePath = path.join(process.env.UPLOAD_PATH || 'uploads/', 'users', user._id.toString(), filename);
    deleteFile(filePath);

    // Remove from user's photos array
    user.photos.splice(photoIndex, 1);

    // If deleted photo was profile photo, make first remaining photo the profile photo
    if (photo.isProfile && user.photos.length > 0) {
      user.photos[0].isProfile = true;
    }

    await user.save();

    res.json({
      message: 'Photo deleted successfully',
      totalPhotos: user.photos.length
    });
  } catch (error) {
    console.error('Delete photo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/photos/:photoId/profile
// @desc    Set photo as profile photo
// @access  Private
router.put('/photos/:photoId/profile', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const photoId = req.params.photoId;
    
    const photo = user.photos.find(photo => photo._id.toString() === photoId);
    
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    // Remove profile flag from all photos
    user.photos.forEach(p => p.isProfile = false);
    
    // Set selected photo as profile
    photo.isProfile = true;

    await user.save();

    res.json({
      message: 'Profile photo updated successfully',
      profilePhoto: photo
    });
  } catch (error) {
    console.error('Set profile photo error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/discover
// @desc    Get potential matches for user
// @access  Private
router.get('/discover', authMiddleware, async (req, res) => {
  try {
    const user = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get users that current user has already swiped on
    const swipedUsers = await Swipe.find({ swiper: user._id }).distinct('swiped');
    
    // Build query for potential matches
    const query = {
      _id: { $ne: user._id, $nin: swipedUsers }, // Exclude self and already swiped users
      age: { 
        $gte: user.preferences.ageRange.min, 
        $lte: user.preferences.ageRange.max 
      },
      'settings.discovery.showMe': true
    };

    // Filter by gender preferences
    if (user.preferences.interestedIn && user.preferences.interestedIn.length > 0) {
      query.gender = { $in: user.preferences.interestedIn };
    }

    // Location-based filtering
    if (user.location && user.location.coordinates) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: user.location.coordinates
          },
          $maxDistance: user.preferences.maxDistance * 1000 // Convert km to meters
        }
      };
    }

    // Find potential matches
    const potentialMatches = await User.find(query)
      .select('-password -email -settings')
      .sort({ lastActive: -1 }) // Prioritize recently active users
      .skip(skip)
      .limit(limit);

    // Calculate compatibility scores and distances
    const matchesWithScores = potentialMatches.map(match => {
      const matchData = match.toObject();
      
      // Calculate distance
      if (user.location && match.location) {
        matchData.distance = Math.round(user.calculateDistance(match));
      }
      
      // Calculate compatibility score based on shared interests
      const sharedInterests = user.interests.filter(interest => 
        match.interests.includes(interest)
      );
      matchData.compatibilityScore = Math.round((sharedInterests.length / Math.max(user.interests.length, 1)) * 100);
      matchData.sharedInterests = sharedInterests;
      
      return matchData;
    });

    // Sort by compatibility score and recent activity
    matchesWithScores.sort((a, b) => {
      const scoreA = a.compatibilityScore + (a.isOnline ? 10 : 0);
      const scoreB = b.compatibilityScore + (b.isOnline ? 10 : 0);
      return scoreB - scoreA;
    });

    res.json({
      matches: matchesWithScores,
      page,
      limit,
      total: matchesWithScores.length,
      hasMore: matchesWithScores.length === limit
    });
  } catch (error) {
    console.error('Discover users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/:userId
// @desc    Get user profile by ID
// @access  Private
router.get('/:userId', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password -email -settings');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Calculate distance if both users have location
    let distance = null;
    if (req.user.location && user.location) {
      distance = Math.round(req.user.calculateDistance(user));
    }

    // Calculate compatibility score
    const sharedInterests = req.user.interests.filter(interest => 
      user.interests.includes(interest)
    );
    const compatibilityScore = Math.round((sharedInterests.length / Math.max(req.user.interests.length, 1)) * 100);

    const userProfile = user.toObject();
    userProfile.distance = distance;
    userProfile.compatibilityScore = compatibilityScore;
    userProfile.sharedInterests = sharedInterests;

    // Increment profile view count
    await User.findByIdAndUpdate(req.params.userId, { $inc: { profileViews: 1 } });

    res.json({
      user: userProfile
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/users/settings
// @desc    Update user settings
// @access  Private
router.put('/settings', authMiddleware, async (req, res) => {
  try {
    const { notifications, privacy, discovery } = req.body;
    const user = req.user;

    if (notifications) {
      user.settings.notifications = { ...user.settings.notifications, ...notifications };
    }
    
    if (privacy) {
      user.settings.privacy = { ...user.settings.privacy, ...privacy };
    }
    
    if (discovery) {
      user.settings.discovery = { ...user.settings.discovery, ...discovery };
    }

    await user.save();

    res.json({
      message: 'Settings updated successfully',
      settings: user.settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;