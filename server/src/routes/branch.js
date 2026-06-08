const express = require('express');
const router = express.Router();
const branchController = require('../controllers/branchController');
const auth = require('../middleware/auth');

// GET all branches
router.get('/', branchController.getAllBranches);

// GET branch performance data
router.get('/performance', branchController.getBranchPerformance);

// GET a single branch
router.get('/:id', branchController.getBranchById);

// POST create a new branch
router.post('/', branchController.createBranch);

// PUT update a branch
router.put('/:id', branchController.updateBranch);

// DELETE a branch
router.delete('/:id', branchController.deleteBranch);

module.exports = router; 