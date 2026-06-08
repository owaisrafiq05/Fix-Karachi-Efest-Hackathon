const express = require('express');
const router = express.Router();
const { Scrap } = require('../models/Scrap');
const { Driver } = require('../models/Driver');
const { User } = require('../models/User');
const mongoose = require('mongoose');

// Get scheduled pickups for a driver
router.get('/scheduled', async (req, res) => {
  try {
    // Check if user has the role 'pickup_truck'
    const driverId = req.query.driverId;
    
    if (driverId) {
      const user = await User.findById(driverId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      if (user.role !== 'pickup_truck') {
        return res.status(403).json({ message: 'Unauthorized. Only pickup truck drivers can view scheduled pickups' });
      }
    }

    const scheduledPickups = await Scrap.find({
      status: 'scheduled'
    }).sort({ 'trackingStages.timestamp': -1 });

    res.json(scheduledPickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get pickup history for a driver
router.get('/history/:driverId', async (req, res) => {
  try {
    // Check if user exists and has the role 'pickup_truck'
    const user = await User.findById(req.params.driverId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'pickup_truck') {
      return res.status(403).json({ message: 'Unauthorized. Only pickup truck drivers can view pickup history' });
    }

    const pickupHistory = await Scrap.find({
      status: { $in: ['collected', 'delivered'] }
    }).sort({ 'trackingStages.timestamp': -1 });

    res.json(pickupHistory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Scan QR code to find scrap
router.post('/scan', async (req, res) => {
  try {
    const { trackingId, driverId } = req.body;
    
    if (!trackingId || !driverId) {
      return res.status(400).json({ message: 'Tracking ID and driver ID are required' });
    }

    // Check if user exists and has the role 'pickup_truck'
    const user = await User.findById(driverId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'pickup_truck') {
      return res.status(403).json({ message: 'Unauthorized. Only pickup truck drivers can perform this action' });
    }

    const scrap = await Scrap.findOne({ trackingId });
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    // Update scrap status to 'collected'
    scrap.status = 'collected';
    scrap.trackingStages.push({
      stage: 'collected',
      timestamp: new Date(),
      notes: req.body.notes || 'Scrap collected by driver',
      location: req.body.location || 'Collection location',
      handledBy: driverId
    });

    await scrap.save();
    res.json(scrap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update scrap status
router.patch('/:trackingId/status', async (req, res) => {
  try {
    const { status, driverId, notes, location } = req.body;
    
    if (!driverId) {
      return res.status(400).json({ message: 'Driver ID is required' });
    }

    // Check if user exists and has the role 'pickup_truck'
    const user = await User.findById(driverId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'pickup_truck') {
      return res.status(403).json({ message: 'Unauthorized. Only pickup truck drivers can update scrap status' });
    }

    const scrap = await Scrap.findOne({ trackingId: req.params.trackingId });
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    scrap.status = status;
    scrap.trackingStages.push({
      stage: status,
      timestamp: new Date(),
      notes: notes || `Status updated to ${status}`,
      location: location || 'Current Location',
      handledBy: driverId
    });

    await scrap.save();
    res.json(scrap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 