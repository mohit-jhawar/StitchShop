const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, updateProfile, toggleWishlist, getWishlist, saveMeasurementProfile, deleteMeasurementProfile } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
], login);

router.get('/me', authMiddleware, getMe);
router.put('/profile', authMiddleware, updateProfile);
router.post('/wishlist/:designId', authMiddleware, toggleWishlist);
router.get('/wishlist', authMiddleware, getWishlist);
router.post('/measurement-profiles', authMiddleware, saveMeasurementProfile);
router.delete('/measurement-profiles/:profileId', authMiddleware, deleteMeasurementProfile);

module.exports = router;
