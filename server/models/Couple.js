const mongoose = require('mongoose');

const coupleSchema = new mongoose.Schema(
  {
    partner1: {
      name: String,
      email: String,
      password: String,
    },
    partner2: {
      name: String,
      email: String,
      password: String,
    },
    relationshipStartDate: {
      type: Date,
      default: null, // Set when proposal is accepted
    },
    proposalAccepted: {
      type: Boolean,
      default: false,
    },
    theme: {
      type: String,
      default: 'light', // 'light' or 'dark'
    },
    memories: [mongoose.Schema.Types.ObjectId], // References to Memory documents
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Couple', coupleSchema);
