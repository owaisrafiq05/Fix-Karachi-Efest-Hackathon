const express = require('express');
const router = express.Router();
const { Scrap } = require('../models/Scrap');
const { CivicReport, calculatePriority, generateReportHash } = require('../models/CivicReport');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// Generate tracking ID
const generateTrackingId = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = uuidv4().split('-')[0].toUpperCase();
  return `SCR${year}${month}${day}${random}`;
};

// Get all scraps for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const scraps = await Scrap.find({ userId: new mongoose.Types.ObjectId(req.params.userId) })
      .sort({ createdAt: -1 });
    res.json(scraps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all scraps (for admin view)
router.get('/', async (req, res) => {
  try {
    const scraps = await Scrap.find().sort({ createdAt: -1 });
    res.json(scraps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new scrap
router.post('/', async (req, res) => {
  try {
    const trackingId = generateTrackingId();
    const currentDate = new Date();
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + 2); // Schedule collection for 2 days later

    const scrap = new Scrap({
      ...req.body,
      userId: new mongoose.Types.ObjectId(req.body.userId),
      trackingId,
      status: 'scheduled',
      trackingStages: [
        {
          stage: 'generated',
          timestamp: currentDate,
          notes: 'Scrap created by user',
          location: req.body.location || 'User Location',
          handledBy: req.body.userName || 'User'
        },
        {
          stage: 'scheduled',
          timestamp: currentDate,
          notes: `Collection scheduled for ${scheduledDate.toLocaleDateString()}`,
          location: req.body.location || 'User Location',
          handledBy: 'System'
        }
      ]
    });
    await scrap.save();

    // Also create linked civic report for transparency
    try {
      const lat = 24.86 + (Math.random() - 0.5) * 0.1;
      const lng = 67.00 + (Math.random() - 0.5) * 0.1;
      const civicData = {
        title: `Recyclable waste: ${scrap.name}`,
        description: scrap.description,
        category: 'recyclable_waste',
        severity: 'medium',
        location: { lat, lng, address: req.body.location || 'Karachi', area: 'Karachi' },
        images: scrap.images,
        reporterId: scrap.userId,
        reporterName: req.body.userName || 'Citizen',
        scrapId: scrap._id,
        reportHash: generateReportHash(lat, lng, 'recyclable_waste', scrap.userId.toString()),
        status: 'verified'
      };
      civicData.priorityScore = calculatePriority({ ...civicData, createdAt: new Date(), verificationCount: 1 }, 1);
      await CivicReport.create(civicData);
    } catch (e) {
      console.error('Civic report link failed:', e.message);
    }

    res.status(201).json(scrap);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get scrap by tracking ID
router.get('/tracking/:trackingId', async (req, res) => {
  try {
    const scrap = await Scrap.findOne({ trackingId: req.params.trackingId });
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }
    res.json(scrap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update scrap status
router.patch('/:id/status', async (req, res) => {
  try {
    const scrap = await Scrap.findById(new mongoose.Types.ObjectId(req.params.id));
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    scrap.status = req.body.status;
    scrap.trackingStages.push({
      stage: req.body.stage,
      timestamp: new Date(),
      notes: req.body.notes,
      location: req.body.location,
      handledBy: req.body.handledBy
    });
    await scrap.save();
    res.json(scrap);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router; 