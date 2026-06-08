const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');
const auth = require('../middleware/auth');

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', authController.signup);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', authController.login);

// @route   GET /api/auth/user/:email
// @desc    Get user by email
// @access  Protected
router.get('/user/:email', auth, authController.getUserByEmail);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Protected
router.get('/me', auth, authController.getCurrentUser);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Protected
router.put('/profile', auth, authController.updateProfile);

module.exports = router; 