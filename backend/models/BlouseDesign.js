const mongoose = require('mongoose');

const blouseDesignSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true },
  image: { type: String, required: [true, 'Image is required'] },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  description: { type: String, trim: true },
  tags: [{ type: String, trim: true, lowercase: true }],
  isAvailable: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('BlouseDesign', blouseDesignSchema);
