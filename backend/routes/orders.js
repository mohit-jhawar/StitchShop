const express = require('express');
const {
  createOrder, adminCreateOrder, getMyOrders, getOrderById, getAllOrders,
  updateOrder, deleteOrder, getCustomerStats, getAdminStats,
  getMonthlyRevenue, getRevenueByDesign,
  addProgressPhoto, deleteProgressPhoto, rateOrder, exportOrders,
} = require('../controllers/orderController');
const { authMiddleware, adminMiddleware, customerMiddleware } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();

// Customer routes
router.post('/', authMiddleware, customerMiddleware, upload.fields([
  { name: 'customDesignImage', maxCount: 1 },
  { name: 'sareeImages', maxCount: 5 },
]), createOrder);
router.get('/my-orders', authMiddleware, customerMiddleware, getMyOrders);
router.get('/customer-stats', authMiddleware, customerMiddleware, getCustomerStats);
router.post('/:id/rate', authMiddleware, customerMiddleware, rateOrder);

// Admin routes — static paths BEFORE /:id
router.post('/admin-create', authMiddleware, adminMiddleware, adminCreateOrder);
router.get('/all', authMiddleware, adminMiddleware, getAllOrders);
router.get('/admin-stats', authMiddleware, adminMiddleware, getAdminStats);
router.get('/monthly-revenue', authMiddleware, adminMiddleware, getMonthlyRevenue);
router.get('/revenue-by-design', authMiddleware, adminMiddleware, getRevenueByDesign);
router.get('/export', authMiddleware, adminMiddleware, exportOrders);
router.put('/:id', authMiddleware, adminMiddleware, updateOrder);
router.delete('/:id', authMiddleware, adminMiddleware, deleteOrder);
router.post('/:id/progress-photo', authMiddleware, adminMiddleware, upload.single('photo'), addProgressPhoto);
router.delete('/:id/progress-photo/:photoIndex', authMiddleware, adminMiddleware, deleteProgressPhoto);

// Shared
router.get('/:id', authMiddleware, getOrderById);

module.exports = router;
