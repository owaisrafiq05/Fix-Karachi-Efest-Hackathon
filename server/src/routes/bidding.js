const express = require('express');
const router = express.Router();
const { Bid, seedDatabase } = require('../models/Bid');
const { Scrap } = require('../models/Scrap');
const { User } = require('../models/User');
const mongoose = require('mongoose');
const { sendBidAcceptedEmail } = require('../utils/emailService');

// Initialize seed data
seedDatabase();

// Get all collected scraps for bidding (Collection Center view)
router.get('/scraps', async (req, res) => {
  try {
    // Verify user is a collection center
    const userId = req.query.userId;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'collection_center') {
      return res.status(403).json({ message: 'Unauthorized. Only collection centers can view collected scraps for bidding' });
    }

    // Get all collected scraps
    const collectedScraps = await Scrap.find({ status: 'collected' })
      .select('_id userId name description quantity weight category images trackingId status trackingStages')
      .sort({ createdAt: -1 });

    // Get user's existing bids for these scraps
    const userBids = await Bid.find({ 
      bidderId: userId,
      scrapId: { $in: collectedScraps.map(scrap => scrap._id) }
    });

    // Map scraps with user's bid info
    const scrapsWithBidInfo = collectedScraps.map(scrap => {
      const userBid = userBids.find(bid => bid.scrapId.equals(scrap._id));
      return {
        ...scrap.toObject(),
        userBid: userBid || null
      };
    });

    res.json(scrapsWithBidInfo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create or update a bid
router.post('/place-bid', async (req, res) => {
  try {
    const { scrapId, bidderId, amount, greenCoins, note } = req.body;

    if (!scrapId || !bidderId || !amount || !greenCoins) {
      return res.status(400).json({ message: 'Scrap ID, bidder ID, amount, and green coins are required' });
    }

    // Verify user is a collection center
    const user = await User.findById(bidderId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'collection_center') {
      return res.status(403).json({ message: 'Unauthorized. Only collection centers can place bids' });
    }

    // Check if scrap exists and has 'collected' status
    const scrap = await Scrap.findById(scrapId);
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    if (scrap.status !== 'collected') {
      return res.status(400).json({ message: 'Bids can only be placed on collected scraps' });
    }

    // Check if this user already has a bid for this scrap
    let bid = await Bid.findOne({ scrapId, bidderId });

    if (bid) {
      // Update existing bid
      bid.amount = amount;
      bid.greenCoins = greenCoins;
      bid.note = note || bid.note;
      bid.status = 'pending'; // Reset status if previously rejected
      await bid.save();
    } else {
      // Create new bid
      bid = new Bid({
        scrapId,
        bidderId,
        amount,
        greenCoins,
        note: note || '',
        status: 'pending'
      });
      await bid.save();
    }

    res.status(201).json(bid);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all bids for a specific scrap (User view)
router.get('/scrap/:scrapId/bids', async (req, res) => {
  try {
    const { scrapId } = req.params;
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Verify scrap exists and belongs to user
    const scrap = await Scrap.findById(scrapId);
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    if (!scrap.userId.equals(userId)) {
      return res.status(403).json({ message: 'Unauthorized. You can only view bids for your own scraps' });
    }

    // Get all bids for this scrap
    const bids = await Bid.find({ scrapId })
      .populate('bidderId', 'name email role')
      .sort({ amount: -1 });

    res.json(bids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Accept a bid
router.post('/accept-bid/:bidId', async (req, res) => {
  try {
    const { bidId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Find the bid
    const bid = await Bid.findById(bidId);
    if (!bid) {
      return res.status(404).json({ message: 'Bid not found' });
    }

    // Find the scrap
    const scrap = await Scrap.findById(bid.scrapId);
    if (!scrap) {
      return res.status(404).json({ message: 'Scrap not found' });
    }

    // Verify scrap belongs to user
    if (!scrap.userId.equals(userId)) {
      return res.status(403).json({ message: 'Unauthorized. You can only accept bids for your own scraps' });
    }

    // Start a session for transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Update this bid to accepted
      bid.status = 'accepted';
      await bid.save({ session });

      // Reject all other bids
      await Bid.updateMany(
        { scrapId: bid.scrapId, _id: { $ne: bid._id } },
        { status: 'rejected' },
        { session }
      );

      // Update scrap status to delivered
      scrap.status = 'delivered';
      scrap.trackingStages.push({
        stage: 'sold',
        timestamp: new Date(),
        notes: `Scrap sold for ${bid.amount} rupees and ${bid.greenCoins} green coins`,
        location: 'Online Platform',
        handledBy: userId
      });
      await scrap.save({ session });

      // Get user data
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }

      // Get collection center data
      const collectionCenter = await User.findById(bid.bidderId);
      if (!collectionCenter) {
        throw new Error('Collection center not found');
      }

      // Update user green coins
      user.greencoins = (user.greencoins || 0) + bid.greenCoins;
      await user.save({ session });

      // Send email notification
      try {
        await sendBidAcceptedEmail(
          user.email,
          {
            userName: user.name,
            scrapName: scrap.name,
            amount: bid.amount,
            greenCoins: bid.greenCoins,
            collectionCenter: collectionCenter.name,
            date: new Date().toLocaleDateString()
          }
        );
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        // Continue without email
      }

      await session.commitTransaction();
      session.endSession();

      res.json({ 
        message: 'Bid accepted successfully',
        bid,
        scrap,
        greenCoins: bid.greenCoins
      });
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's scraps with bid information
router.get('/user/:userId/scraps', async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get all scraps belonging to the user
    const scraps = await Scrap.find({ userId })
      .sort({ createdAt: -1 });

    // Get all bids for these scraps
    const scrapIds = scraps.map(scrap => scrap._id);
    const bids = await Bid.find({ scrapId: { $in: scrapIds } })
      .populate('bidderId', 'name email role');

    // Group bids by scrap ID
    const bidsByScrapId = {};
    bids.forEach(bid => {
      const scrapId = bid.scrapId.toString();
      if (!bidsByScrapId[scrapId]) {
        bidsByScrapId[scrapId] = [];
      }
      bidsByScrapId[scrapId].push(bid);
    });

    // Map scraps with bid info
    const scrapsWithBids = scraps.map(scrap => {
      const scrapId = scrap._id.toString();
      return {
        ...scrap.toObject(),
        bids: bidsByScrapId[scrapId] || [],
        bidCount: (bidsByScrapId[scrapId] || []).length,
        highestBid: (bidsByScrapId[scrapId] || []).reduce((max, bid) => 
          (bid.amount > max ? bid.amount : max), 0)
      };
    });

    res.json(scrapsWithBids);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 