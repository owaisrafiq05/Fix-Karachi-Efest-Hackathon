const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    if (err.message?.includes('ENOTFOUND') || err.message?.includes('querySrv')) {
      throw new Error(
        `Cannot reach MongoDB cluster. Check MONGODB_URI in server/.env — copy a fresh connection string from MongoDB Atlas → Connect → Drivers. Original error: ${err.message}`
      );
    }
    throw err;
  }
};

module.exports = { connectDB };
