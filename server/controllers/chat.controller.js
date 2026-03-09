const asyncHandler = require('express-async-handler');
const Conversation = require('../models/Conversation');
const Group = require('../models/Group');
const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Access or Create a 1v1 conversation
// @route   POST /api/chat
// @access  Private
const accessChat = asyncHandler(async (req, res) => {
    const { userId } = req.body; // the other user's ID

    if (!userId) {
        res.status(400);
        throw new Error('UserId param not sent with request');
    }

    let isChat = await Conversation.find({
        $and: [
            { participants: { $elemMatch: { $eq: req.user._id } } },
            { participants: { $elemMatch: { $eq: userId } } },
        ],
    })
        .populate('participants', '-password')
        .populate('lastMessage');

    isChat = await User.populate(isChat, {
        path: 'lastMessage.sender',
        select: 'name avatar email',
    });

    if (isChat.length > 0) {
        res.send(isChat[0]);
    } else {
        var chatData = {
            participants: [req.user._id, userId],
        };

        try {
            const createdChat = await Conversation.create(chatData);
            const FullChat = await Conversation.findOne({ _id: createdChat._id }).populate(
                'participants',
                '-password'
            );
            res.status(200).json(FullChat);
        } catch (error) {
            res.status(400);
            throw new Error(error.message);
        }
    }
});

// @desc    Fetch all user's chats (1v1 + groups)
// @route   GET /api/chat
// @access  Private
const fetchChats = asyncHandler(async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: { $elemMatch: { $eq: req.user._id } },
        })
            .populate('participants', '-password')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        const populatedConversations = await User.populate(conversations, {
            path: 'lastMessage.sender',
            select: 'name avatar email',
        });

        const groups = await Group.find({
            members: { $elemMatch: { $eq: req.user._id } },
        })
            .populate('members', '-password')
            .populate('admin', '-password')
            .populate('lastMessage')
            .sort({ updatedAt: -1 });

        const populatedGroups = await User.populate(groups, {
            path: 'lastMessage.sender',
            select: 'name avatar email',
        });

        // Formatting them into a common structure
        const allChats = [
            ...populatedConversations.map((c) => ({ ...c.toObject(), isGroupChat: false })),
            ...populatedGroups.map((g) => ({ ...g.toObject(), isGroupChat: true })),
        ];

        allChats.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        res.status(200).send(allChats);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// @desc    Create New Group Chat
// @route   POST /api/chat/group
// @access  Private
const createGroupChat = asyncHandler(async (req, res) => {
    if (!req.body.users || !req.body.name) {
        return res.status(400).send({ message: 'Please Fill all the feilds' });
    }

    var users = JSON.parse(req.body.users); // expect a stringified array

    if (users.length < 2) {
        return res.status(400).send('More than 2 users are required to form a group chat');
    }

    users.push(req.user); // add current user

    try {
        const groupChat = await Group.create({
            name: req.body.name,
            members: users,
            admin: req.user,
        });

        const fullGroupChat = await Group.findOne({ _id: groupChat._id })
            .populate('members', '-password')
            .populate('admin', '-password');

        res.status(200).json({ ...fullGroupChat.toObject(), isGroupChat: true });
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

// @desc    Rename Group
// @route   PUT /api/chat/group/rename
// @access  Private
const renameGroup = asyncHandler(async (req, res) => {
    const { chatId, chatName } = req.body;

    const updatedChat = await Group.findByIdAndUpdate(
        chatId,
        {
            name: chatName,
        },
        {
            new: true,
        }
    )
        .populate('members', '-password')
        .populate('admin', '-password');

    if (!updatedChat) {
        res.status(404);
        throw new Error('Chat Not Found');
    } else {
        res.json({ ...updatedChat.toObject(), isGroupChat: true });
    }
});

// @desc    Remove user from Group
// @route   PUT /api/chat/group/remove
// @access  Private
const removeFromGroup = asyncHandler(async (req, res) => {
    const { chatId, userId } = req.body;

    const removed = await Group.findByIdAndUpdate(
        chatId,
        {
            $pull: { members: userId },
        },
        {
            new: true,
        }
    )
        .populate('members', '-password')
        .populate('admin', '-password');

    if (!removed) {
        res.status(404);
        throw new Error('Chat Not Found');
    } else {
        res.json({ ...removed.toObject(), isGroupChat: true });
    }
});

// @desc    Add user to Group
// @route   PUT /api/chat/group/add
// @access  Private
const addToGroup = asyncHandler(async (req, res) => {
    const { chatId, userId } = req.body;

    const added = await Group.findByIdAndUpdate(
        chatId,
        {
            $push: { members: userId },
        },
        {
            new: true,
        }
    )
        .populate('members', '-password')
        .populate('admin', '-password');

    if (!added) {
        res.status(404);
        throw new Error('Chat Not Found');
    } else {
        res.json({ ...added.toObject(), isGroupChat: true });
    }
});

module.exports = {
    accessChat,
    fetchChats,
    createGroupChat,
    renameGroup,
    addToGroup,
    removeFromGroup,
};
