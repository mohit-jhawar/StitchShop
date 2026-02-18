const express = require('express');
const { getAllPayments, getMyPayments } = require('../controllers/paymentController');
const { authMiddleware, adminMiddleware, customerMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/all', authMiddleware, adminMiddleware, getAllPayments);
router.get('/my-payments', authMiddleware, customerMiddleware, getMyPayments);

module.exports = router;
