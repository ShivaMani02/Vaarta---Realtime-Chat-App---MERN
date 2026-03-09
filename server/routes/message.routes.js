const express = require('express');
const {
    allMessages,
    sendMessage,
    deleteMessage,
    pinMessage,
} = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.route('/:chatId').get(protect, allMessages);
router.route('/').post(protect, sendMessage);
router.route('/:messageId/delete').put(protect, deleteMessage);
router.route('/:messageId/pin').put(protect, pinMessage);

module.exports = router;
