const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const Match = require('../models/Match');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/messages/:matchId
// @desc    Get messages for a specific match
// @access  Private
router.get('/:matchId', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Verify user is part of this match
    const match = await Match.findOne({
      _id: matchId,
      users: req.user._id,
      isActive: true
    });

    if (!match) {
      return res.status(404).json({ message: 'Match not found or access denied' });
    }

    // Get messages for this match
    const messages = await Message.find({
      match: matchId,
      isDeleted: false
    })
    .populate('sender', 'name photos')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    // Mark messages as read
    await Message.updateMany(
      {
        match: matchId,
        sender: { $ne: req.user._id },
        isRead: false
      },
      {
        isRead: true,
        readAt: new Date()
      }
    );

    // Reset unread count for this user in the match
    await match.resetUnreadCount(req.user._id);

    const total = await Message.countDocuments({
      match: matchId,
      isDeleted: false
    });

    res.json({
      messages: messages.reverse(), // Reverse to show oldest first
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages/:matchId
// @desc    Send a message in a match
// @access  Private
router.post('/:matchId', authMiddleware, [
  body('content').trim().isLength({ min: 1, max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { matchId } = req.params;
    const { content, messageType = 'text' } = req.body;

    // Verify user is part of this match
    const match = await Match.findOne({
      _id: matchId,
      users: req.user._id,
      isActive: true
    }).populate('users', 'name');

    if (!match) {
      return res.status(404).json({ message: 'Match not found or access denied' });
    }

    // Create new message
    const message = new Message({
      match: matchId,
      sender: req.user._id,
      content,
      messageType
    });

    await message.save();
    await message.populate('sender', 'name photos');

    // Update match with last message and activity
    match.lastMessage = message._id;
    match.lastActivity = new Date();
    
    // Increment unread count for the other user
    const otherUser = match.users.find(user => 
      user._id.toString() !== req.user._id.toString()
    );
    await match.incrementUnreadCount(otherUser._id);

    // Get the app instance to emit socket event
    const { io } = require('../server');
    
    // Emit message to match room
    io.to(`match_${matchId}`).emit('new_message', {
      message: message.toObject(),
      matchId
    });

    res.status(201).json({
      message: 'Message sent successfully',
      data: message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/messages/:messageId
// @desc    Edit a message
// @access  Private
router.put('/:messageId', authMiddleware, [
  body('content').trim().isLength({ min: 1, max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { messageId } = req.params;
    const { content } = req.body;

    // Find message and verify ownership
    const message = await Message.findOne({
      _id: messageId,
      sender: req.user._id,
      isDeleted: false
    });

    if (!message) {
      return res.status(404).json({ message: 'Message not found or access denied' });
    }

    // Check if message is too old to edit (e.g., 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    if (message.createdAt < fifteenMinutesAgo) {
      return res.status(400).json({ message: 'Message is too old to edit' });
    }

    // Update message
    await message.editContent(content);
    await message.populate('sender', 'name photos');

    // Emit update to match room
    const { io } = require('../server');
    io.to(`match_${message.match}`).emit('message_updated', {
      message: message.toObject()
    });

    res.json({
      message: 'Message updated successfully',
      data: message
    });
  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/messages/:messageId
// @desc    Delete a message
// @access  Private
router.delete('/:messageId', authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;

    // Find message and verify ownership
    const message = await Message.findOne({
      _id: messageId,
      sender: req.user._id,
      isDeleted: false
    });

    if (!message) {
      return res.status(404).json({ message: 'Message not found or access denied' });
    }

    // Soft delete the message
    await message.softDelete();

    // Emit deletion to match room
    const { io } = require('../server');
    io.to(`match_${message.match}`).emit('message_deleted', {
      messageId: message._id,
      matchId: message.match
    });

    res.json({
      message: 'Message deleted successfully'
    });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/messages/unread/count
// @desc    Get total unread message count for user
// @access  Private
router.get('/unread/count', authMiddleware, async (req, res) => {
  try {
    const unreadCount = await Message.getUnreadCount(req.user._id);

    res.json({
      unreadCount
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/messages/:matchId/read
// @desc    Mark all messages in a match as read
// @access  Private
router.post('/:matchId/read', authMiddleware, async (req, res) => {
  try {
    const { matchId } = req.params;

    // Verify user is part of this match
    const match = await Match.findOne({
      _id: matchId,
      users: req.user._id,
      isActive: true
    });

    if (!match) {
      return res.status(404).json({ message: 'Match not found or access denied' });
    }

    // Mark messages as read
    const result = await Message.markAsRead(matchId, req.user._id);
    
    // Reset unread count for this user in the match
    await match.resetUnreadCount(req.user._id);

    res.json({
      message: 'Messages marked as read',
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error('Mark messages as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;