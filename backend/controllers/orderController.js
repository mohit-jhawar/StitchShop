const Order = require('../models/Order');
const Payment = require('../models/Payment');
const { sendOrderStatusEmail } = require('../utils/email');

const toDataUri = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

// Customer: Create order
exports.createOrder = async (req, res) => {
  try {
    const { design, instructions, amount, dueDate, priority } = req.body;
    let measurements = req.body.measurements;
    if (typeof measurements === 'string') {
      try { measurements = JSON.parse(measurements); } catch (e) { measurements = {}; }
    }

    const orderData = {
      customer: req.user._id,
      design: design || null,
      measurements: measurements || {},
      instructions,
      amount: amount || 0,
      dueDate,
      priority: priority || 'Normal',
      sareeImages: [],
      timeline: [{ event: 'Order placed', note: 'Your order has been received and is being reviewed.' }],
    };

    if (req.files) {
      if (req.files.customDesignImage?.[0]) {
        // Use relative path with forward slashes
        orderData.customDesignImage = req.files.customDesignImage[0].path.replace(/\\/g, '/');
      }
      if (req.files.sareeImages) {
        orderData.sareeImages = req.files.sareeImages.map((f) => f.path.replace(/\\/g, '/'));
      }
    }

    const order = await Order.create(orderData);
    const populated = await order.populate(['customer', 'design']);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Create order on behalf of customer
exports.adminCreateOrder = async (req, res) => {
  try {
    const { customer, design, measurements, instructions, amount, dueDate, status, paymentStatus, priority } = req.body;
    if (!customer) return res.status(400).json({ message: 'Customer is required' });
    if (!amount) return res.status(400).json({ message: 'Amount is required' });

    let parsedMeasurements = measurements;
    if (typeof measurements === 'string') {
      try { parsedMeasurements = JSON.parse(measurements); } catch (e) { parsedMeasurements = {}; }
    }

    const orderData = {
      customer,
      design: design || null,
      measurements: parsedMeasurements || {},
      instructions,
      amount,
      dueDate,
      status: status || 'Pending',
      paymentStatus: paymentStatus || 'Unpaid',
      paidAt: paymentStatus === 'Paid' ? new Date() : undefined,
      priority: priority || 'Normal',
      sareeImages: [],
      timeline: [{ event: 'Order created by admin' }],
    };

    const order = await Order.create(orderData);

    // Auto-create payment record if order is created as Paid
    if (order.paymentStatus === 'Paid') {
      await Payment.create({ order: order._id, customer: order.customer, amount: order.amount, status: 'Paid' });
    }

    const populated = await order.populate(['customer', 'design']);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer: Get my orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).populate('design').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Shared: Get single order
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('design').populate('customer', 'name email phone');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const { status, paymentStatus, priority } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (priority) filter.priority = priority;

    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate('design')
      .sort({ priority: -1, createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Update order
exports.updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus, adminNotes, dueDate, amount, priority } = req.body;

    const existingOrder = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!existingOrder) return res.status(404).json({ message: 'Order not found' });

    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentStatus === 'Paid' && existingOrder.paymentStatus !== 'Paid') updateData.paidAt = new Date();
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;
    if (dueDate) updateData.dueDate = dueDate;
    if (amount !== undefined) updateData.amount = amount;
    if (priority) updateData.priority = priority;

    // Auto-build timeline entries
    const timelineEntries = [];
    if (status && status !== existingOrder.status) {
      timelineEntries.push({ event: `Status updated to ${status}`, date: new Date() });
    }
    if (paymentStatus && paymentStatus !== existingOrder.paymentStatus) {
      timelineEntries.push({ event: `Payment marked as ${paymentStatus}`, date: new Date() });
    }
    if (adminNotes && adminNotes !== existingOrder.adminNotes) {
      timelineEntries.push({ event: 'Admin note updated', note: adminNotes, date: new Date() });
    }
    if (priority && priority !== existingOrder.priority) {
      timelineEntries.push({ event: `Priority set to ${priority}`, date: new Date() });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { ...updateData, ...(timelineEntries.length ? { $push: { timeline: { $each: timelineEntries } } } : {}) },
      { new: true, runValidators: true }
    ).populate('customer', 'name email phone').populate('design');

    // Auto-create payment record
    if (paymentStatus === 'Paid') {
      const existingPayment = await Payment.findOne({ order: order._id, status: 'Paid' });
      if (!existingPayment) {
        await Payment.create({ order: order._id, customer: order.customer._id, amount: order.amount, status: 'Paid' });
      }
    }

    // Send email on status change
    if (status && status !== existingOrder.status && existingOrder.customer?.email) {
      sendOrderStatusEmail({
        customerEmail: existingOrder.customer.email,
        customerName: existingOrder.customer.name,
        orderId: existingOrder._id,
        status,
      });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Delete order
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    await Payment.deleteMany({ order: order._id });
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Add progress photo
exports.addProgressPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Photo is required' });
    const { caption } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          progressPhotos: { url: req.file.path.replace(/\\/g, '/'), caption: caption || '' },
          timeline: { event: 'Progress photo uploaded', note: caption || '', date: new Date() },
        },
      },
      { new: true }
    ).populate('customer', 'name email phone').populate('design');

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Delete progress photo
exports.deleteProgressPhoto = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    order.progressPhotos.splice(Number(req.params.photoIndex), 1);
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer: Rate delivered order
exports.rateOrder = async (req, res) => {
  try {
    const { rating, review } = req.body;
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ message: 'Rating must be 1–5' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.customer.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });
    if (order.status !== 'Delivered') return res.status(400).json({ message: 'Can only rate delivered orders' });

    order.rating = rating;
    order.review = review || '';
    order.reviewedAt = new Date();
    order.timeline.push({ event: `Customer rated ${rating}/5`, date: new Date() });
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Export all orders as CSV
exports.exportOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name email phone')
      .populate('design', 'title');

    const header = ['Order ID', 'Customer', 'Email', 'Phone', 'Design', 'Amount', 'Status', 'Payment', 'Priority', 'Rating', 'Due Date', 'Created Date'].join(',');
    const rows = orders.map((o) =>
      [
        o._id, o.customer?.name || '', o.customer?.email || '', o.customer?.phone || '',
        o.design?.title || 'Custom Design', o.amount, o.status, o.paymentStatus,
        o.priority, o.rating || '', o.dueDate ? new Date(o.dueDate).toLocaleDateString() : '',
        new Date(o.createdAt).toLocaleDateString(),
      ].map((v) => `"${v}"`).join(',')
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=orders-${Date.now()}.csv`);
    res.send([header, ...rows].join('\n'));
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Customer: Dashboard stats
exports.getCustomerStats = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id });
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => ['Pending', 'Cutting', 'Stitching', 'Ready'].includes(o.status)).length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const dueAmount = orders.filter((o) => o.paymentStatus === 'Unpaid').reduce((sum, o) => sum + o.amount, 0);
    res.json({ totalOrders, activeOrders, completedOrders, dueAmount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Dashboard stats
exports.getAdminStats = async (req, res) => {
  try {
    const orders = await Order.find();
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
    const rushOrders = orders.filter((o) => o.priority === 'Rush').length;
    const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid').length;
    const unpaidOrders = orders.filter((o) => o.paymentStatus === 'Unpaid').length;
    const totalRevenue = orders.filter((o) => o.paymentStatus === 'Paid').reduce((sum, o) => sum + o.amount, 0);
    const unpaidAmount = orders.filter((o) => o.paymentStatus === 'Unpaid').reduce((sum, o) => sum + o.amount, 0);
    const ratedOrders = orders.filter((o) => o.rating);
    const avgRating = ratedOrders.length > 0
      ? (ratedOrders.reduce((s, o) => s + o.rating, 0) / ratedOrders.length).toFixed(1)
      : null;

    res.json({ totalOrders, pendingOrders, completedOrders, rushOrders, totalRevenue, paidOrders, unpaidOrders, paidAmount: totalRevenue, unpaidAmount, avgRating });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Monthly revenue
exports.getMonthlyRevenue = async (req, res) => {
  try {
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formatted = revenue.map((r) => ({ month: `${months[r._id.month - 1]} ${r._id.year}`, revenue: r.total, orders: r.count }));
    res.json(formatted.reverse());
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Admin: Revenue by design
exports.getRevenueByDesign = async (req, res) => {
  try {
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'Paid', design: { $ne: null } } },
      { $group: { _id: '$design', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $lookup: { from: 'blousedesigns', localField: '_id', foreignField: '_id', as: 'designInfo' } },
      { $unwind: '$designInfo' },
      { $project: { title: '$designInfo.title', total: 1, count: 1 } },
      { $sort: { total: -1 } },
    ]);
    res.json(revenue);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
