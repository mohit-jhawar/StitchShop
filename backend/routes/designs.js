const express = require('express');
const { getAllDesigns, getDesignById, createDesign, updateDesign, deleteDesign } = require('../controllers/designController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { upload } = require('../config/upload');

const router = express.Router();

router.get('/', authMiddleware, getAllDesigns);
router.get('/:id', authMiddleware, getDesignById);
router.post('/', authMiddleware, adminMiddleware, upload.single('image'), createDesign);
router.put('/:id', authMiddleware, adminMiddleware, upload.single('image'), updateDesign);
router.delete('/:id', authMiddleware, adminMiddleware, deleteDesign);

module.exports = router;
