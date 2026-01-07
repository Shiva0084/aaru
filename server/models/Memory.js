const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema(
  {
    coupleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Couple',
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: String,
    date: {
      type: Date,
      required: true,
    },
    location: {
      latitude: Number,
      longitude: Number,
      name: String,
    },
    media: [{
      type: {
        type: String,
        enum: ['image', 'video']
      },
      url: String
    }],
    isPinned: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Memory', memorySchema);
