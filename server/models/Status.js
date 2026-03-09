const mongoose = require('mongoose');

const statusSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        text: {
            type: String,
            required: true,
            maxlength: 100,
        },
        expiresAt: {
            type: Date,
            required: true,
            default: () => Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        },
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }
);

statusSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Status = mongoose.model('Status', statusSchema);
module.exports = Status;
