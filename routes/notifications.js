const express = require('express');
const notificationController = require('../controllers/notificationController');
const auth = require('../middleware/auth');

const router = express.Router();

// Get notifications
router.get('/', auth, notificationController.getNotifications);

// Mark as read
router.put('/:id/read', auth, notificationController.markAsRead);

module.exports = router;