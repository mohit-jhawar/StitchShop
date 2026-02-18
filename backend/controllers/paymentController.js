const Order = require('../models/Order');

// Admin: Get all payments — derived from paid orders to match dashboard stats
exports.getAllPayments = async (req, res) => {
  try {
    const paidOrders = await Order.find({ paymentStatus: 'Paid' })
      .populate('customer', 'name email phone')
      .populate('design', 'title')
      .sort({ updatedAt: -1 });

    const payments = paidOrders.map((o) => ({
      _id: o._id,
      order: { _id: o._id },
      customer: o.customer,
      amount: o.amount,
      paymentDate: o.paidAt || o.createdAt,
      status: 'Paid',
    }));

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer: Get my payments — derived from orders to match dashboard stats
exports.getMyPayments = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ updatedAt: -1 });

    const payments = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .map((o) => ({
        _id: o._id,
        order: { _id: o._id },
        amount: o.amount,
        paymentDate: o.paidAt || o.createdAt,
        status: 'Paid',
      }));

    const totalPaid = orders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.amount, 0);

    const totalUnpaid = orders
      .filter((o) => o.paymentStatus === 'Unpaid')
      .reduce((sum, o) => sum + o.amount, 0);

    res.json({ payments, totalPaid, totalUnpaid });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
