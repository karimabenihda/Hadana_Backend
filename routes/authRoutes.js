const express = require('express');
const router = express.Router();
const { register,login, verifyEmail,sendEmailVerification } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.get('/verify-email', verifyEmail);
router.post('/send-email-verification',sendEmailVerification)


module.exports = router;