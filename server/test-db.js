const mongoose = require('mongoose');
require('dotenv').config();

console.log('Testing MongoDB Connection...');
console.log('URI:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':***@'));

mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('✓ MongoDB Connected Successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('✗ MongoDB Connection Error:', error.message);
    process.exit(1);
  });
