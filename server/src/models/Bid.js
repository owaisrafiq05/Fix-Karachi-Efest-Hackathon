const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

const bidSchema = new mongoose.Schema({
  scrapId: {
    type: ObjectId,
    ref: 'Scrap',
    required: true
  },
  bidderId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  greenCoins: {
    type: Number,
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Create index for faster querying
bidSchema.index({ scrapId: 1, bidderId: 1 });

const Bid = mongoose.model('Bid', bidSchema);

// Seed data
const seedBids = [
  {
    scrapId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d9'),
    bidderId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0e1'),
    amount: 5000,
    greenCoins: 500,
    note: 'We offer the best price for your e-waste',
    status: 'pending'
  },
  {
    scrapId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d9'),
    bidderId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0e2'),
    amount: 4800,
    greenCoins: 480,
    note: 'Quick pickup and payment',
    status: 'pending'
  }
];

// Insert seed data if collection is empty
const seedDatabase = async () => {
  try {
    const count = await Bid.countDocuments();
    if (count === 0) {
      await Bid.insertMany(seedBids);
      console.log('Bid seed data inserted successfully');
    }
  } catch (error) {
    console.error('Error seeding bid data:', error);
  }
};

module.exports = { Bid, seedDatabase }; 