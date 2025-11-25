const express = require('express');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

// Get profile
router.get('/profile', auth, userController.getProfile);

// Update profile
router.put('/profile', auth, userController.updateProfile);

// Search users
router.get('/search', auth, userController.searchUsers);

// Get all faculties and departments
router.get('/faculties-departments', userController.getFacultiesDepartments);

module.exports = router;