const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const scrapRoutes = require('./routes/scrap');
const walletRoutes = require('./routes/wallet');
const pickupRoutes = require('./routes/pickup');
const authRoutes = require('./routes/auth');
const biddingRoutes = require('./routes/bidding');
const institutionRoutes = require('./routes/institution');
const branchRoutes = require('./routes/branch');
const civicRoutes = require('./routes/civic');
const notificationRoutes = require('./routes/notifications');
const authorityRoutes = require('./routes/authority');
const { seedCivicData } = require('./models/CivicReport');
const { User, seedUsers } = require('./models/User');
const { Scrap, seedDatabase } = require('./models/Scrap');
const { Driver, seedDriversData } = require('./models/Driver');
const { connectDB } = require('./config/db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/scraps', scrapRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/pickup', pickupRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/bidding', biddingRoutes);
app.use('/api/institution', institutionRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/civic', civicRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/authority', authorityRoutes);

const startServer = async () => {
  try {
    await connectDB();

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      await User.insertMany(seedUsers);
      console.log('Seeded users');
    }

    await seedDriversData();

    const scrapCount = await Scrap.countDocuments();
    if (scrapCount === 0) {
      await seedDatabase();
      console.log('Seeded scraps');
    }

    await seedCivicData();
  } catch (error) {
    console.error('Database startup error:', error);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer(); 