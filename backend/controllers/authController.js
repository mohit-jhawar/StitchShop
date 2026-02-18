const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const generateToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, password, phone } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({ name, email, password, phone, role: 'customer' });
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, likedDesigns: [] },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    const token = generateToken(user._id, user.role);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, likedDesigns: user.likedDesigns || [] },
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      id: user._id, name: user.name, email: user.email, role: user.role,
      phone: user.phone, savedMeasurements: user.savedMeasurements,
      measurementProfiles: user.measurementProfiles || [],
      likedDesigns: user.likedDesigns || [], loyaltyPoints: user.loyaltyPoints || 0,
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body; // savedMeasurements is admin-only via /customers/:id
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, phone }, { new: true, runValidators: true }
    );
    res.json({
      id: user._id, name: user.name, email: user.email, role: user.role,
      phone: user.phone, savedMeasurements: user.savedMeasurements,
      measurementProfiles: user.measurementProfiles || [],
      likedDesigns: user.likedDesigns || [], loyaltyPoints: user.loyaltyPoints || 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const { designId } = req.params;
    const user = await User.findById(req.user._id);
    const idx = user.likedDesigns.findIndex((id) => id.toString() === designId);
    if (idx > -1) {
      user.likedDesigns.splice(idx, 1);
    } else {
      user.likedDesigns.push(designId);
    }
    await user.save();
    res.json({ likedDesigns: user.likedDesigns });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('likedDesigns');
    res.json(user.likedDesigns || []);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.saveMeasurementProfile = async (req, res) => {
  try {
    const { name, bust, waist, hip, shoulderWidth, sleeveLength, blouseLength, frontNeckDepth, backNeckDepth } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ message: 'Profile name is required' });
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { measurementProfiles: { name: name.trim(), bust, waist, hip, shoulderWidth, sleeveLength, blouseLength, frontNeckDepth, backNeckDepth } } },
      { new: true }
    );
    res.status(201).json(user.measurementProfiles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteMeasurementProfile = async (req, res) => {
  try {
    const { profileId } = req.params;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { measurementProfiles: { _id: profileId } } },
      { new: true }
    );
    res.json(user.measurementProfiles);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
