const mongoose = require('mongoose');

const letterSchema = new mongoose.Schema(
  {
    coupleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Couple',
      required: true,
    },
    writtenBy: {
      type: String,
      required: true, // partner1 or partner2
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    visibility: {
      type: String,
      enum: ['both', 'writer-only', 'unlocked-date'],
      default: 'both',
    },
    unlockedDate: {
      type: Date,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Letter', letterSchema);
