const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/signup', authController.signup);
router.post('/signin', authController.signin);
router.post('/forgot-password', authController.sendOTP);
router.post('/verify-otp', authController.verifyOTP);

module.exports = router;
