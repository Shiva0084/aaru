const express = require('express');
const router = express.Router();
const Memory = require('../models/Memory');
const Couple = require('../models/Couple');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept images and videos
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// GET: Fetch all memories for couple
router.get('/:coupleId', async (req, res) => {
  try {
    const { coupleId } = req.params;
    const { sort } = req.query;

    let query = { coupleId };

    let sortOption = { date: -1 }; // Default: newest first
    if (sort === 'oldest') sortOption = { date: 1 };
    if (sort === 'pinned') sortOption = { isPinned: -1, date: -1 };

    const memories = await Memory.find(query).sort(sortOption);
    res.json({ success: true, memories });
  } catch (error) {
    console.error('Fetch memories error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST: Create new memory
router.post('/', upload.array('media', 10), async (req, res) => {
  try {
    const { coupleId, title, description, date, location, isPinned } = req.body;

    if (!coupleId || !title || !date) {
      return res.status(400).json({ error: 'coupleId, title, and date are required' });
    }

    // Parse location if it's a string
    let parsedLocation = location;
    if (typeof location === 'string') {
      parsedLocation = JSON.parse(location);
    }

    // Get uploaded file paths
    const media = req.files ? req.files.map(file => ({
      type: file.mimetype.startsWith('image/') ? 'image' : 'video',
      url: `/uploads/${file.filename}`
    })) : [];

    const memory = new Memory({
      coupleId,
      title,
      description,
      date,
      location: parsedLocation,
      isPinned: isPinned || false,
      media: media
    });

    await memory.save();
    res.json({ success: true, memory });
  } catch (error) {
    console.error('Create memory error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT: Update memory
router.put('/:id', upload.array('media', 10), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    // Parse location if it's a string
    if (updates.location && typeof updates.location === 'string') {
      updates.location = JSON.parse(updates.location);
    }

    // If new files uploaded, add them to existing media
    if (req.files && req.files.length > 0) {
      const memory = await Memory.findById(id);
      const existingMedia = memory.media || [];
      const newMedia = req.files.map(file => ({
        type: file.mimetype.startsWith('image/') ? 'image' : 'video',
        url: `/uploads/${file.filename}`
      }));
      updates.media = [...existingMedia, ...newMedia];
    }

    const memory = await Memory.findByIdAndUpdate(id, updates, { new: true });
    
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    res.json({ success: true, memory });
  } catch (error) {
    console.error('Update memory error:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE: Delete memory
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const memory = await Memory.findByIdAndDelete(id);
    
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    res.json({ success: true, message: 'Memory deleted' });
  } catch (error) {
    console.error('Delete memory error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Toggle pin status
router.patch('/:id/pin', async (req, res) => {
  try {
    const { id } = req.params;
    
    const memory = await Memory.findById(id);
    if (!memory) {
      return res.status(404).json({ error: 'Memory not found' });
    }

    memory.isPinned = !memory.isPinned;
    await memory.save();

    res.json({ success: true, memory });
  } catch (error) {
    console.error('Pin toggle error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
