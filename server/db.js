const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✓ MongoDB Connected');
  } catch (error) {
    console.error('✗ MongoDB Connection Error:', error.message);
    console.warn('⚠️ Running in offline mode - check MongoDB Atlas credentials');
    // Don't exit, allow server to run for testing
  }
};

module.exports = connectDB;
