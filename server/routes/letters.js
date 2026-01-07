const express = require('express');
const router = express.Router();
const Letter = require('../models/Letter');

// GET: Fetch all letters for couple
router.get('/:coupleId', async (req, res) => {
  try {
    const { coupleId } = req.params;
    const { viewer } = req.query; // 'partner1' or 'partner2'

    let letters = await Letter.find({ coupleId }).sort({ createdAt: -1 });
    
    // Filter based on visibility and viewer
    const now = new Date();
    letters = letters.filter(letter => {
      // If visibility is 'both', everyone can see
      if (letter.visibility === 'both') return true;
      
      // If visibility is 'writer-only', only writer can see
      if (letter.visibility === 'writer-only') {
        return letter.writtenBy === viewer;
      }
      
      // If visibility is 'unlocked-date', check if date has passed
      if (letter.visibility === 'unlocked-date') {
        if (!letter.unlockedDate) return true; // No date set, show it
        return now >= new Date(letter.unlockedDate);
      }
      
      return true;
    });

    res.json({ success: true, letters });
  } catch (error) {
    console.error('Fetch letters error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST: Create new letter
router.post('/', async (req, res) => {
  try {
    const { coupleId, writtenBy, title, content, visibility, unlockedDate } = req.body;

    if (!coupleId || !writtenBy || !title || !content) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const letter = new Letter({
      coupleId,
      writtenBy,
      title,
      content,
      visibility: visibility || 'both',
      unlockedDate: visibility === 'unlocked-date' ? unlockedDate : null,
    });

    await letter.save();
    res.json({ success: true, letter });
  } catch (error) {
    console.error('Create letter error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT: Update letter
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const letter = await Letter.findByIdAndUpdate(id, updates, { new: true });
    
    if (!letter) {
      return res.status(404).json({ error: 'Letter not found' });
    }

    res.json({ success: true, letter });
  } catch (error) {
    console.error('Update letter error:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE: Delete letter
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const letter = await Letter.findByIdAndDelete(id);
    
    if (!letter) {
      return res.status(404).json({ error: 'Letter not found' });
    }

    res.json({ success: true, message: 'Letter deleted' });
  } catch (error) {
    console.error('Delete letter error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
