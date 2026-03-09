const asyncHandler = require('express-async-handler');
const Message = require('../models/Message');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Group = require('../models/Group');

// @desc    Get all Messages
// @route   GET /api/message/:chatId
// @access  Private
const allMessages = asyncHandler(async (req, res) => {
    try {
        const isGroup = req.query.isGroup === 'true';

        let query = {};
        if (isGroup) {
            query = { groupId: req.params.chatId };
        } else {
            query = { conversationId: req.params.chatId };
        }

        const messages = await Message.find(query)
            .populate('sender', 'name avatar email')
            .populate('conversationId')
            .populate('groupId');
        res.json(messages);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// @desc    Create New Message
// @route   POST /api/message
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
    const { text, chatId, isGroup } = req.body;

    if (!text || !chatId) {
        console.log('Invalid data passed into request');
        return res.sendStatus(400);
    }

    var newMessage = {
        sender: req.user._id,
        text: text,
    };

    if (isGroup) {
        newMessage.groupId = chatId;
    } else {
        newMessage.conversationId = chatId;
    }

    try {
        var message = await Message.create(newMessage);

        message = await message.populate('sender', 'name avatar');
        if (isGroup) {
            message = await message.populate('groupId');
            await User.populate(message, {
                path: 'groupId.members',
                select: 'name avatar email',
            });
            await Group.findByIdAndUpdate(req.body.chatId, { lastMessage: message });
        } else {
            message = await message.populate('conversationId');
            await User.populate(message, {
                path: 'conversationId.participants',
                select: 'name avatar email',
            });
            await Conversation.findByIdAndUpdate(req.body.chatId, { lastMessage: message });
        }

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// @desc    Delete message
// @route   PUT /api/message/:messageId/delete
// @access  Private
const deleteMessage = asyncHandler(async (req, res) => {
    try {
        const message = await Message.findById(req.params.messageId);

        if (!message) {
            res.status(404);
            throw new Error("Message not found");
        }

        if (message.sender.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error("Cannot delete other user's message");
        }

        message.isDeleted = true;
        await message.save();

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// @desc    Pin message
// @route   PUT /api/message/:messageId/pin
// @access  Private
const pinMessage = asyncHandler(async (req, res) => {
    try {
        const message = await Message.findById(req.params.messageId);

        if (!message) {
            res.status(404);
            throw new Error("Message not found");
        }

        message.isPinned = !message.isPinned;
        await message.save();

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

module.exports = { allMessages, sendMessage, deleteMessage, pinMessage };
