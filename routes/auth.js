const express = require('express');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Register
router.post('/register', [
  body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('faculty').trim().isLength({ min: 1 }).withMessage('Faculty is required'),
  body('department').trim().isLength({ min: 1 }).withMessage('Department is required'),
  body('year').isInt({ min: 1, max: 6 }).withMessage('Year must be between 1 and 6')
], handleValidationErrors, authController.register);

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').exists().withMessage('Password is required')
], handleValidationErrors, authController.login);

// Logout
router.post('/logout', authController.logout);

module.exports = router;