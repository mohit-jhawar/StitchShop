const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  design: { type: mongoose.Schema.Types.ObjectId, ref: 'BlouseDesign', default: null },
  customDesignImage: String,
  sareeImages: [String],
  measurements: {
    bust: Number, waist: Number, hip: Number,
    shoulderWidth: Number, sleeveLength: Number,
    blouseLength: Number, frontNeckDepth: Number, backNeckDepth: Number,
  },
  instructions: { type: String, trim: true },
  status: {
    type: String,
    enum: ['Pending', 'Cutting', 'Stitching', 'Ready', 'Delivered'],
    default: 'Pending',
  },
  paymentStatus: { type: String, enum: ['Paid', 'Unpaid'], default: 'Unpaid' },
  amount: { type: Number, required: [true, 'Amount is required'], min: 0 },
  dueDate: Date,
  adminNotes: { type: String, trim: true },
  priority: { type: String, enum: ['Normal', 'Rush'], default: 'Normal' },
  progressPhotos: [{
    url: { type: String, required: true },
    caption: { type: String, trim: true },
    uploadedAt: { type: Date, default: Date.now },
  }],
  timeline: [{
    event: { type: String, required: true },
    note: { type: String, trim: true },
    date: { type: Date, default: Date.now },
  }],
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String, trim: true },
  reviewedAt: Date,
  paidAt: Date,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Order', orderSchema);
