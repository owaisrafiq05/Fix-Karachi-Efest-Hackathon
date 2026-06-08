const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

const redemptionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['cash', 'store'],
    required: true
  },
  // For cash redemptions
  amount: { type: Number },
  paymentMethod: { type: String },
  accountNumber: { type: String },
  // For store redemptions
  itemId: { type: Number },
  points: { type: Number },
  // Common fields
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  redeemedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['user', 'collection_center', 'pickup_truck', 'authority', 'institution'],
    default: 'user',
    required: true
  },
  phone: { type: String },
  bio: { type: String, default: 'Recycling Enthusiast' },
  avatar: { type: String },
  location: { type: String, default: 'Karachi, Pakistan' },
  
  // Address Information
  country: { type: String, default: 'Pakistan' },
  city: { type: String, default: 'Karachi, Pakistan' },
  postalCode: { type: String },
  taxId: { type: String },
  
  // Social Links
  facebook: { type: String, default: 'https://www.facebook.com/' },
  twitter: { type: String, default: 'https://x.com/' },
  linkedin: { type: String, default: 'https://www.linkedin.com/' },
  instagram: { type: String, default: 'https://instagram.com/' },
  
  // Wallet Information
  greencoins: { type: Number, default: 0 },
  walletBalance: { type: Number, default: 0 },
  redemptionHistory: [redemptionSchema],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Seed data
const seedUsers = [
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d1'),
    name: 'John Doe',
    email: 'john@example.com',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'user',
    phone: '03001234567',
    bio: 'Recycling Enthusiast',
    location: 'Karachi, Pakistan',
    country: 'Pakistan',
    city: 'Karachi, Pakistan',
    postalCode: 'ERT 2489',
    taxId: 'AS4568384',
    facebook: 'https://www.facebook.com/johndoe',
    twitter: 'https://x.com/johndoe',
    linkedin: 'https://www.linkedin.com/in/johndoe',
    instagram: 'https://instagram.com/johndoe',
    greencoins: 1500,
    walletBalance: 1000,
    redemptionHistory: [
      {
        type: 'cash',
        amount: 500,
        paymentMethod: 'easypaisa',
        accountNumber: '03001234567',
        status: 'completed',
        redeemedAt: new Date('2024-03-15')
      }
    ]
  },
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d2'),
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'user',
    greencoins: 2500,
    walletBalance: 2000,
    redemptionHistory: [
      {
        type: 'cash',
        amount: 1000,
        paymentMethod: 'jaazcash',
        accountNumber: '03111234567',
        status: 'completed',
        redeemedAt: new Date('2024-03-10')
      }
    ]
  },
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d3'),
    name: 'Collection Center A',
    email: 'center@example.com',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'collection_center',
    greencoins: 0,
    walletBalance: 5000
  },
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d4'),
    name: 'Pickup Truck 1',
    email: 'truck@example.com',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'pickup_truck',
    greencoins: 0,
    walletBalance: 1000
  },
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d5'),
    name: 'Karachi Authority',
    email: 'authority@karachi.gov.pk',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'authority',
    greencoins: 0,
    walletBalance: 0,
    location: 'Karachi, Pakistan'
  },
  {
    _id: new ObjectId('65f1a2b3c4d5e6f7a8b9c0d6'),
    name: 'Green School Network',
    email: 'institution@example.com',
    password: '$2a$10$X7Q8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6',
    role: 'institution',
    greencoins: 3500,
    walletBalance: 0,
    location: 'Karachi, Pakistan'
  }
];

module.exports = { User, seedUsers }; 