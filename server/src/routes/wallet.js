const express = require('express');
const router = express.Router();
const { User } = require('../models/User');

// Get store items
router.get('/store/items', async (req, res) => {
  try {
    const storeItems = [
      {
        id: 1,
        name: "Eco-friendly Water Bottle",
        image: "data:image/jpeg;base64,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",
        points: 1500,
        discount: "20% off",
        stock: 50
      },
      {
        id: 2,
        name: "Recycled Cotton T-shirt",
        image: "/images/product/eco-tshirt.jpg",
        points: 2000,
        discount: "Free shipping",
        stock: 30
      },
      {
        id: 3,
        name: "Organic Food Voucher",
        image: "/images/product/eco-voucher.jpg",
        points: 1200,
        discount: "10% off",
        stock: 100
      }
    ];
    res.json(storeItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Redeem store item
router.post('/store/redeem', async (req, res) => {
  try {
    const { userId, itemId } = req.body;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get store item details (in real app, this would come from a StoreItem model)
    const storeItems = [
      { id: 1, points: 1500 },
      { id: 2, points: 2000 },
      { id: 3, points: 1200 }
    ];
    
    const item = storeItems.find(i => i.id === itemId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (user.greencoins < item.points) {
      return res.status(400).json({ message: 'Insufficient green points' });
    }

    // Add redemption to history
    user.redemptionHistory.push({
      type: 'store',
      itemId,
      points: item.points,
      status: 'completed',
      redeemedAt: new Date()
    });

    // Update green points
    user.greencoins -= item.points;

    await user.save();
    res.json({ 
      message: 'Item redeemed successfully',
      remainingPoints: user.greencoins
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await User.find({}, 'name greencoins')
      .sort({ greencoins: -1 })
      .limit(10);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user wallet details
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      greencoins: user.greencoins,
      walletBalance: user.walletBalance,
      redemptionHistory: user.redemptionHistory
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Redeem greencoins for cash
router.post('/:userId/redeem', async (req, res) => {
  try {
    const { amount, paymentMethod, accountNumber } = req.body;
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.greencoins < amount) {
      return res.status(400).json({ message: 'Insufficient greencoins' });
    }

    // Add redemption to history
    user.redemptionHistory.push({
      type: 'cash',
      amount,
      paymentMethod,
      accountNumber,
      status: 'pending',
      redeemedAt: new Date()
    });

    // Update greencoins and wallet balance
    user.greencoins -= amount;
    let newBalance = parseInt(user.walletBalance) + parseInt(amount);
    user.walletBalance = newBalance + "";

    await user.save();
    res.json({ message: 'Redemption request submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 