const BlouseDesign = require('../models/BlouseDesign');



exports.getAllDesigns = async (req, res) => {
  try {
    const { tags, minPrice, maxPrice } = req.query;
    const filter = {};
    if (tags) {
      const tagArray = tags.split(',').map((t) => t.trim().toLowerCase());
      filter.tags = { $in: tagArray };
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const designs = await BlouseDesign.find(filter).sort({ createdAt: -1 });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getDesignById = async (req, res) => {
  try {
    const design = await BlouseDesign.findById(req.params.id);
    if (!design) return res.status(404).json({ message: 'Design not found' });
    res.json(design);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createDesign = async (req, res) => {
  try {
    console.log('Creating design. Body:', req.body);
    console.log('File:', req.file);

    const { title, price, description, tags } = req.body;
    if (!req.file) return res.status(400).json({ message: 'Image is required' });

    const parsedTags = tags
      ? (typeof tags === 'string' ? tags.split(',').map((t) => t.trim().toLowerCase()) : tags)
      : [];

    const design = await BlouseDesign.create({
      title,
      image: req.file.path.replace(/\\/g, '/'),
      price,
      description,
      tags: parsedTags
    });
    res.status(201).json(design);
  } catch (error) {
    console.error('SERVER ERROR in createDesign:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateDesign = async (req, res) => {
  try {
    const { title, price, description, tags } = req.body;
    const updateData = { title, price, description };
    if (req.file) updateData.image = req.file.path.replace(/\\/g, '/');
    if (tags !== undefined) {
      updateData.tags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim().toLowerCase()) : tags;
    }

    const design = await BlouseDesign.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!design) return res.status(404).json({ message: 'Design not found' });
    res.json(design);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteDesign = async (req, res) => {
  try {
    const design = await BlouseDesign.findByIdAndDelete(req.params.id);
    if (!design) return res.status(404).json({ message: 'Design not found' });
    res.json({ message: 'Design deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
