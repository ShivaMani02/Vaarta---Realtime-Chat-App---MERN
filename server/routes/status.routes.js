const express = require('express');
const { createStatus, getStatuses } = require('../controllers/status.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.route('/').post(protect, createStatus).get(protect, getStatuses);

module.exports = router;
