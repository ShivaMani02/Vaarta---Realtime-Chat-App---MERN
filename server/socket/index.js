const socketIO = require('socket.io');
const User = require('../models/User');

const setupSocket = (server) => {
    const io = socketIO(server, {
        pingTimeout: 60000,
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        },
    });

    // Keep track of connected users { userId: socketId }
    let onlineUsers = {};

    io.on('connection', (socket) => {
        console.log('Connected to socket.io');

        socket.on('setup', async (userData) => {
            socket.join(userData._id);
            onlineUsers[userData._id] = socket.id;

            // Update user lastSeen and let others know
            await User.findByIdAndUpdate(userData._id, { lastSeen: new Date() });
            io.emit('user_online', userData._id);

            socket.emit('connected');
        });

        socket.on('join_chat', (room) => {
            socket.join(room);
            console.log('User Joined Room: ' + room);
        });

        socket.on('typing', (room) => socket.in(room).emit('typing'));
        socket.on('stop_typing', (room) => socket.in(room).emit('stop_typing'));

        socket.on('send_message', (newMessageReceived) => {
            let chat;
            if (newMessageReceived.groupId) {
                chat = newMessageReceived.groupId;
            } else {
                chat = newMessageReceived.conversationId;
            }

            if (!chat.members && !chat.participants) return console.log('chat users not defined');

            let users = chat.members || chat.participants;

            users.forEach((user) => {
                if (user._id === newMessageReceived.sender._id) return;
                socket.in(user._id).emit('receive_message', newMessageReceived);
            });
        });

        socket.on('message_seen', ({ messageId, chatId, userId }) => {
            // Broadcast seen status
            socket.in(chatId).emit('message_seen', { messageId, chatId, userId });
        });

        socket.on('disconnect', () => {
            console.log('USER DISCONNECTED');
            // Find the user that disconnected
            const disconnectedUserId = Object.keys(onlineUsers).find(key => onlineUsers[key] === socket.id);
            if (disconnectedUserId) {
                delete onlineUsers[disconnectedUserId];
                io.emit('user_offline', disconnectedUserId);
                // Update last seen
                User.findByIdAndUpdate(disconnectedUserId, { lastSeen: new Date() }).exec();
            }
        });
    });
};

module.exports = setupSocket;
