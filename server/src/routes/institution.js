const express = require('express');
const router = express.Router();
const institutionController = require('../controllers/institutionController');
const auth = require('../middleware/auth');

// Dashboard statistics route
router.get('/dashboard/stats', institutionController.getDashboardStats);

// Branches routes
router.get('/branches', institutionController.getBranches);
router.get('/branches/performance', institutionController.getBranchPerformance);

// Pickups routes
router.get('/pickups/recent', institutionController.getRecentPickups);

// Green points routes
router.get('/points', institutionController.getPoints);

// ESG reports routes
router.get('/esg-reports', institutionController.getESGReports);
router.get('/esg-reports/:reportId/download', institutionController.downloadESGReport);
router.get('/esg-reports/:reportId/print', institutionController.printESGReport);

// Leaderboard route
router.get('/leaderboard', institutionController.getLeaderboard);

// Rewards routes
router.get('/rewards', institutionController.getRewards);
router.post('/rewards/:rewardId/redeem', institutionController.redeemReward);

// Environmental causes routes
router.get('/causes', institutionController.getCauses);
router.post('/causes/:causeId/donate', institutionController.donateToCause);

// Inventory routes
router.get('/inventory', institutionController.getInventory);
router.post('/inventory', institutionController.addInventory);

// Schedule routes
router.get('/schedules', institutionController.getSchedules);
router.post('/schedules', institutionController.addSchedule);

// Contact routes
router.get('/contacts', institutionController.getContacts);
router.post('/contacts', institutionController.addContact);

module.exports = router; 