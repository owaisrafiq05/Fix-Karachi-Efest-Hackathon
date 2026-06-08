const mongoose = require('mongoose');

// Get all branches
exports.getAllBranches = async (req, res) => {
  try {
    // Mock data - replace with database query in a real app
    const branches = [
      {
        _id: '1',
        name: 'Main Campus',
        location: 'City Center',
        totalStudents: 800,
        totalRevenue: 45000,
        totalExpenses: 28000,
        performanceScore: 92.5
      },
      {
        _id: '2',
        name: 'North Branch',
        location: 'North District',
        totalStudents: 450,
        totalRevenue: 32000,
        totalExpenses: 21000,
        performanceScore: 78.3
      },
      {
        _id: '3',
        name: 'South Branch',
        location: 'South District',
        totalStudents: 250,
        totalRevenue: 18000,
        totalExpenses: 12000,
        performanceScore: 85.1
      }
    ];
    
    res.json(branches);
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ message: 'Failed to fetch branches' });
  }
};

// Get a single branch
exports.getBranchById = async (req, res) => {
  try {
    const branchId = req.params.id;
    
    // Mock data - replace with database query in a real app
    const branches = [
      {
        _id: '1',
        name: 'Main Campus',
        location: 'City Center',
        totalStudents: 800,
        totalRevenue: 45000,
        totalExpenses: 28000,
        performanceScore: 92.5
      },
      {
        _id: '2',
        name: 'North Branch',
        location: 'North District',
        totalStudents: 450,
        totalRevenue: 32000,
        totalExpenses: 21000,
        performanceScore: 78.3
      },
      {
        _id: '3',
        name: 'South Branch',
        location: 'South District',
        totalStudents: 250,
        totalRevenue: 18000,
        totalExpenses: 12000,
        performanceScore: 85.1
      }
    ];
    
    const branch = branches.find(b => b._id === branchId);
    
    if (!branch) {
      return res.status(404).json({ message: 'Branch not found' });
    }
    
    res.json(branch);
  } catch (error) {
    console.error('Error fetching branch:', error);
    res.status(500).json({ message: 'Failed to fetch branch' });
  }
};

// Create a new branch
exports.createBranch = async (req, res) => {
  try {
    const { name, location, totalStudents, totalRevenue, totalExpenses } = req.body;
    
    if (!name || !location) {
      return res.status(400).json({ message: 'Name and location are required' });
    }
    
    // Mock creation - in a real app, save to database
    const newBranch = {
      _id: Date.now().toString(),
      name,
      location,
      totalStudents: totalStudents || 0,
      totalRevenue: totalRevenue || 0,
      totalExpenses: totalExpenses || 0,
      performanceScore: 0
    };
    
    res.status(201).json(newBranch);
  } catch (error) {
    console.error('Error creating branch:', error);
    res.status(500).json({ message: 'Failed to create branch' });
  }
};

// Update a branch
exports.updateBranch = async (req, res) => {
  try {
    const branchId = req.params.id;
    const { name, location, totalStudents, totalRevenue, totalExpenses } = req.body;
    
    if (!name || !location) {
      return res.status(400).json({ message: 'Name and location are required' });
    }
    
    // Mock update - in a real app, update in database
    const updatedBranch = {
      _id: branchId,
      name,
      location,
      totalStudents: totalStudents || 0,
      totalRevenue: totalRevenue || 0,
      totalExpenses: totalExpenses || 0,
      performanceScore: 0 // Would be calculated in a real app
    };
    
    res.json(updatedBranch);
  } catch (error) {
    console.error('Error updating branch:', error);
    res.status(500).json({ message: 'Failed to update branch' });
  }
};

// Delete a branch
exports.deleteBranch = async (req, res) => {
  try {
    const branchId = req.params.id;
    
    // Mock deletion - in a real app, delete from database
    
    res.json({ message: 'Branch deleted successfully' });
  } catch (error) {
    console.error('Error deleting branch:', error);
    res.status(500).json({ message: 'Failed to delete branch' });
  }
};

// Get branch performance data
exports.getBranchPerformance = async (req, res) => {
  try {
    const timeframe = req.query.timeframe || 'monthly';
    
    // Mock data - replace with database query in a real app
    const branches = [
      {
        _id: '1',
        name: 'Main Campus',
        location: 'City Center',
        totalStudents: 800,
        totalRevenue: 45000,
        totalExpenses: 28000,
        performanceScore: 92.5
      },
      {
        _id: '2',
        name: 'North Branch',
        location: 'North District',
        totalStudents: 450,
        totalRevenue: 32000,
        totalExpenses: 21000,
        performanceScore: 78.3
      },
      {
        _id: '3',
        name: 'South Branch',
        location: 'South District',
        totalStudents: 250,
        totalRevenue: 18000,
        totalExpenses: 12000,
        performanceScore: 85.1
      },
      {
        _id: '4',
        name: 'East Wing',
        location: 'Eastern Suburb',
        totalStudents: 180,
        totalRevenue: 12000,
        totalExpenses: 8000,
        performanceScore: 75.8
      },
      {
        _id: '5',
        name: 'West Wing',
        location: 'Western Suburb',
        totalStudents: 120,
        totalRevenue: 9000,
        totalExpenses: 6000,
        performanceScore: 71.2
      }
    ];
    
    // Sort by performance score
    branches.sort((a, b) => b.performanceScore - a.performanceScore);
    
    res.json(branches);
  } catch (error) {
    console.error('Error fetching branch performance:', error);
    res.status(500).json({ message: 'Failed to fetch branch performance' });
  }
}; 