const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

const trackingStageSchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: [
      'generated',
      'scheduled',
      'collected',
      'weighed',
      'transferred',
      'quality_check',
      'blockchain_logged',
      'dispatched',
      'processed',
      'stored',
      'sold',
      'emission_logged',
      'rewards_generated'
    ],
    required: true
  },
  timestamp: {
    type: Date,
    required: true
  },
  notes: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  handledBy: {
    type: String,
    required: true
  }
});

const scrapSchema = new mongoose.Schema({
  userId: {
    type: ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  weight: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  images: [{
    type: String
  }],
  trackingId: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'scheduled', 'collected', 'delivered'],
    default: 'pending'
  },
  trackingStages: [trackingStageSchema]
}, {
  timestamps: true
});

const Scrap = mongoose.model('Scrap', scrapSchema);

// Seed data
const seedData = [
  {
    userId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d1'),
    name: 'Old Electronics',
    description: 'Collection of old computers and mobile phones',
    quantity: 5,
    weight: 15.5,
    category: 'E-Waste',
    images: ['https://example.com/electronics1.jpg', 'https://example.com/electronics2.jpg'],
    trackingId: 'SCR240301ABC123',
    status: 'delivered',
    trackingStages: [
      {
        stage: 'generated',
        timestamp: new Date('2024-03-01T10:00:00Z'),
        notes: 'Scrap created by user',
        location: 'User Location',
        handledBy: 'John Doe'
      },
      {
        stage: 'scheduled',
        timestamp: new Date('2024-03-01T10:30:00Z'),
        notes: 'Collection scheduled for March 3, 2024',
        location: 'User Location',
        handledBy: 'System'
      },
      {
        stage: 'collected',
        timestamp: new Date('2024-03-03T14:00:00Z'),
        notes: 'Scrap collected by collection team',
        location: 'User Location',
        handledBy: 'Collection Team'
      },
      {
        stage: 'weighed',
        timestamp: new Date('2024-03-03T15:30:00Z'),
        notes: 'Scrap weighed and categorized',
        location: 'Collection Center',
        handledBy: 'Weighing Team'
      },
      {
        stage: 'processed',
        timestamp: new Date('2024-03-04T09:00:00Z'),
        notes: 'Scrap processed and recycled',
        location: 'Recycling Center',
        handledBy: 'Processing Team'
      }
    ]
  },
  {
    userId: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d1'),
    name: 'Metal Scrap',
    description: 'Various metal parts and components',
    quantity: 10,
    weight: 25.0,
    category: 'Metal',
    images: ['https://example.com/metal1.jpg', 'https://example.com/metal2.jpg'],
    trackingId: 'SCR240301DEF456',
    status: 'collected',
    trackingStages: [
      {
        stage: 'generated',
        timestamp: new Date('2024-03-01T11:00:00Z'),
        notes: 'Scrap created by user',
        location: 'User Location',
        handledBy: 'Jane Smith'
      },
      {
        stage: 'scheduled',
        timestamp: new Date('2024-03-01T11:30:00Z'),
        notes: 'Collection scheduled for March 3, 2024',
        location: 'User Location',
        handledBy: 'System'
      },
      {
        stage: 'collected',
        timestamp: new Date('2024-03-03T15:00:00Z'),
        notes: 'Scrap collected by collection team',
        location: 'User Location',
        handledBy: 'Collection Team'
      }
    ]
  }
];

// Insert seed data if collection is empty
const seedDatabase = async () => {
  try {
    const count = await Scrap.countDocuments();
    if (count === 0) {
      await Scrap.insertMany(seedData);
      console.log('Scrap seed data inserted successfully');
    }
  } catch (error) {
    console.error('Error seeding scrap data:', error);
  }
};

module.exports = { Scrap, seedDatabase }; 