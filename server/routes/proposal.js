const express = require('express');
const router = express.Router();
const Couple = require('../models/Couple');
const Memory = require('../models/Memory');

// POST: Accept proposal and set relationship start date
router.post('/accept', async (req, res) => {
  try {
    const { partner1Name, partner2Name } = req.body;

    if (!partner1Name || !partner2Name) {
      return res.status(400).json({ error: 'Partner names required' });
    }

    // Create or update couple document with timestamp
    const couple = await Couple.findOneAndUpdate(
      {}, // For now, we'll work with a single couple doc
      {
        'partner1.name': partner1Name,
        'partner2.name': partner2Name,
        relationshipStartDate: new Date(),
        proposalAccepted: true,
      },
      { upsert: true, new: true }
    );

    // Automatically create Anniversary memory
    const anniversaryMemory = new Memory({
      coupleId: couple._id,
      title: '💍 Our Anniversary',
      description: 'The day we officially started our journey together!',
      date: couple.relationshipStartDate,
      isPinned: true,
    });
    await anniversaryMemory.save();

    res.json({
      success: true,
      message: 'Proposal accepted!',
      relationshipStartDate: couple.relationshipStartDate,
      coupleId: couple._id,
    });
  } catch (error) {
    console.error('Proposal error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET: Check if proposal is already accepted
router.get('/status', async (req, res) => {
  try {
    const couple = await Couple.findOne({});
    
    if (!couple || !couple.proposalAccepted) {
      return res.json({
        accepted: false,
      });
    }

    res.json({
      accepted: true,
      relationshipStartDate: couple.relationshipStartDate,
      coupleId: couple._id,
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
