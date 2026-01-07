const express = require('express');
const router = express.Router();
const Meet = require('../models/Meet');

// GET: Fetch all meets for couple
router.get('/:coupleId', async (req, res) => {
  try {
    const { coupleId } = req.params;
    const { filter } = req.query;

    let query = { coupleId };
    
    // Filter by completion status
    if (filter === 'upcoming') {
      query.isCompleted = false;
      query.scheduledDate = { $gte: new Date() };
    } else if (filter === 'past') {
      query.$or = [
        { isCompleted: true },
        { isCompleted: false, scheduledDate: { $lt: new Date() } }
      ];
    }

    const meets = await Meet.find(query).sort({ scheduledDate: 1 });
    res.json({ success: true, meets });
  } catch (error) {
    console.error('Fetch meets error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET: Get next upcoming meet
router.get('/:coupleId/next', async (req, res) => {
  try {
    const { coupleId } = req.params;
    
    const nextMeet = await Meet.findOne({
      coupleId,
      isCompleted: false,
      scheduledDate: { $gte: new Date() }
    }).sort({ scheduledDate: 1 });

    res.json({ success: true, nextMeet });
  } catch (error) {
    console.error('Fetch next meet error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST: Create new meet
router.post('/', async (req, res) => {
  try {
    const { coupleId, title, description, location, scheduledDate } = req.body;

    if (!coupleId || !title || !scheduledDate) {
      return res.status(400).json({ error: 'coupleId, title, and scheduledDate are required' });
    }

    const meet = new Meet({
      coupleId,
      title,
      description,
      location,
      scheduledDate,
    });

    await meet.save();
    res.json({ success: true, meet });
  } catch (error) {
    console.error('Create meet error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT: Update meet
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const meet = await Meet.findByIdAndUpdate(id, updates, { new: true });
    
    if (!meet) {
      return res.status(404).json({ error: 'Meet not found' });
    }

    res.json({ success: true, meet });
  } catch (error) {
    console.error('Update meet error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Mark meet as completed
router.patch('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    
    const meet = await Meet.findById(id);
    if (!meet) {
      return res.status(404).json({ error: 'Meet not found' });
    }

    meet.isCompleted = true;
    meet.completedAt = new Date();
    await meet.save();

    res.json({ success: true, meet });
  } catch (error) {
    console.error('Complete meet error:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE: Delete meet
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const meet = await Meet.findByIdAndDelete(id);
    
    if (!meet) {
      return res.status(404).json({ error: 'Meet not found' });
    }

    res.json({ success: true, message: 'Meet deleted' });
  } catch (error) {
    console.error('Delete meet error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
