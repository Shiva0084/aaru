const mongoose = require('mongoose');

const meetSchema = new mongoose.Schema(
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
    location: {
      latitude: Number,
      longitude: Number,
      name: String,
    },
    scheduledDate: {
      type: Date,
      required: true,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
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

module.exports = mongoose.model('Meet', meetSchema);
