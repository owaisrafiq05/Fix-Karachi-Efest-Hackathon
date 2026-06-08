const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  vehicleNumber: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Driver = mongoose.model('Driver', driverSchema);

// Seed data
const seedDrivers = [
  {
    id: 'DRIVER123',
    name: 'John Smith',
    vehicleNumber: 'TRK-001',
    phone: '+1234567890',
    status: 'active'
  },
  {
    id: 'DRIVER456',
    name: 'Mike Johnson',
    vehicleNumber: 'TRK-002',
    phone: '+1987654321',
    status: 'active'
  }
];

const seedDriversData = async () => {
  try {
    const count = await Driver.countDocuments();
    if (count === 0) {
      await Driver.insertMany(seedDrivers);
      console.log('Drivers seeded successfully');
    }
  } catch (error) {
    console.error('Error seeding drivers:', error);
  }
};

module.exports = { Driver, seedDriversData }; 