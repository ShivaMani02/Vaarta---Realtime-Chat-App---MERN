const asyncHandler = require('express-async-handler');
const Status = require('../models/Status');

// @desc    Create new status
// @route   POST /api/status
// @access  Private
const createStatus = asyncHandler(async (req, res) => {
    const { text } = req.body;

    if (!text) {
        res.status(400);
        throw new Error('Please add a text to status');
    }

    const status = await Status.create({
        userId: req.user._id,
        text,
    });

    const populatedStatus = await status.populate('userId', 'name avatar');
    res.status(201).json(populatedStatus);
});

// @desc    Get all active statuses from all users
// @route   GET /api/status
// @access  Private
const getStatuses = asyncHandler(async (req, res) => {
    // Get all active statuses since expiresAt is handled by MongoDB TTL
    const statuses = await Status.find()
        .populate('userId', 'name avatar')
        .sort({ createdAt: -1 });

    res.json(statuses);
});

module.exports = { createStatus, getStatuses };
