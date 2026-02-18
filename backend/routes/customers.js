const express = require('express');
const {
  createCustomer, getAllCustomers, getCustomerById, updateCustomer,
  getCustomerOrders, deleteCustomer,
} = require('../controllers/customerController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, adminMiddleware, createCustomer);
router.get('/', authMiddleware, adminMiddleware, getAllCustomers);
router.get('/:id', authMiddleware, adminMiddleware, getCustomerById);
router.put('/:id', authMiddleware, adminMiddleware, updateCustomer);
router.get('/:id/orders', authMiddleware, adminMiddleware, getCustomerOrders);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCustomer);

module.exports = router;
