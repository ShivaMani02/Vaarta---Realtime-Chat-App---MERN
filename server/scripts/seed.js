require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Group = require('../models/Group');
const Status = require('../models/Status');

const MONGODB_URI = process.env.MONGODB_URI;

const usersData = [
    { name: 'Alice Smith', email: 'alice@example.com', mobileNumber: '+10000000001', isEmailVerified: true, password: 'password123', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alice' },
    { name: 'Bob Jones', email: 'bob@example.com', mobileNumber: '+10000000002', isEmailVerified: true, password: 'password123', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Bob' },
    { name: 'Charlie Dave', email: 'charlie@example.com', mobileNumber: '+10000000003', isEmailVerified: true, password: 'password123', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Charlie' },
];

const seedData = async () => {
    try {
        if (!MONGODB_URI) throw new Error('MONGODB_URI is not defined in .env');

        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');

        await User.deleteMany();
        await Conversation.deleteMany();
        await Message.deleteMany();
        await Group.deleteMany();
        await Status.deleteMany();
        console.log('Cleared existing data');

        const createdUsers = await User.create(usersData);
        console.log(`Created ${createdUsers.length} users`);

        // Create a 1v1 conversation
        const p1 = createdUsers[0]._id;
        const p2 = createdUsers[1]._id;

        const conv = await Conversation.create({
            participants: [p1, p2],
        });

        // Create a sample message
        const msg = await Message.create({
            sender: p1,
            conversationId: conv._id,
            text: 'Hello Bob! This is Alice.',
            status: 'sent',
        });

        conv.lastMessage = msg._id;
        await conv.save();

        // Create a Group conversation
        const p3 = createdUsers[2]._id;
        const grp = await Group.create({
            name: 'Friends Community',
            members: [p1, p2, p3],
            admin: p1
        });

        const grpMsg = await Message.create({
            sender: p2,
            groupId: grp._id,
            text: 'Hey everyone, glad to be here!',
            status: 'delivered'
        });

        grp.lastMessage = grpMsg._id;
        await grp.save();

        console.log('Created sample conversations and messages');

        // Create Status
        await Status.create({
            userId: p3,
            text: '🚀 Starting a new journey with Vaarta!',
        });

        console.log('Created sample status');
        console.log('Database Seeding Completed Successfully');
        process.exit();
    } catch (error) {
        console.error('Error with seed data: ', error);
        process.exit(1);
    }
};

seedData();
