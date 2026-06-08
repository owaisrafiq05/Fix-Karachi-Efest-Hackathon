const { User } = require('../models/User');
const { Scrap } = require('../models/Scrap');
const mongoose = require('mongoose');

// Get institution dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    // In a real app, get institution ID from authenticated user
    const userId = req.query.userId || req.user?.id;
    
    // Mock data for now - replace with actual database queries
    const dashboardStats = {
      totalBranches: 5,
      totalStudents: 1500,
      performanceScore: 85,
      greenPoints: 3500,
      totalRecycled: 1250
    };
    
    res.json(dashboardStats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics' });
  }
};

// Get institution branches
exports.getBranches = async (req, res) => {
  try {
    // In a real app, get branches from database for the authenticated institution
    const branches = [
      {
        id: '1',
        name: 'Main Campus',
        totalStudents: 800,
        totalRecycled: 650,
        performance: 92,
        points: 1800
      },
      {
        id: '2',
        name: 'North Branch',
        totalStudents: 450,
        totalRecycled: 350,
        performance: 78,
        points: 1200
      },
      {
        id: '3',
        name: 'South Branch',
        totalStudents: 250,
        totalRecycled: 250,
        performance: 85,
        points: 500
      }
    ];
    
    res.json(branches);
  } catch (error) {
    console.error('Error fetching branches:', error);
    res.status(500).json({ message: 'Failed to fetch branches' });
  }
};

// Get recent pickups
exports.getRecentPickups = async (req, res) => {
  try {
    // In a real app, get pickups from database for the authenticated institution
    const pickups = [
      {
        id: '1',
        branch: 'Main Campus',
        date: '2023-06-15',
        weight: 120,
        status: 'Completed'
      },
      {
        id: '2',
        branch: 'North Branch',
        date: '2023-06-12',
        weight: 85,
        status: 'Completed'
      },
      {
        id: '3',
        branch: 'South Branch',
        date: '2023-06-20',
        weight: 65,
        status: 'Scheduled'
      }
    ];
    
    res.json(pickups);
  } catch (error) {
    console.error('Error fetching recent pickups:', error);
    res.status(500).json({ message: 'Failed to fetch recent pickups' });
  }
};

// Get green points data
exports.getPoints = async (req, res) => {
  try {
    const timeframe = req.query.timeframe || 'month';
    
    // Mock data for now - replace with actual database queries
    const pointsData = {
      total: 3500,
      available: 2800,
      pending: 700,
      history: [
        {
          date: '2023-06-15',
          points: 350,
          activity: 'Paper recycling'
        },
        {
          date: '2023-06-10',
          points: 250,
          activity: 'Plastic recycling'
        },
        {
          date: '2023-06-05',
          points: 400,
          activity: 'E-waste recycling'
        }
      ]
    };
    
    res.json(pointsData);
  } catch (error) {
    console.error('Error fetching points data:', error);
    res.status(500).json({ message: 'Failed to fetch points data' });
  }
};

// Get ESG reports
exports.getESGReports = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const reports = [
      {
        id: '1',
        title: 'Annual Sustainability Report',
        date: '2023-05-15',
        type: 'Annual',
        status: 'Completed'
      },
      {
        id: '2',
        title: 'Quarterly Carbon Footprint',
        date: '2023-04-01',
        type: 'Quarterly',
        status: 'Completed'
      },
      {
        id: '3',
        title: 'Waste Reduction Initiative',
        date: '2023-06-10',
        type: 'Special',
        status: 'In Progress'
      }
    ];
    
    res.json(reports);
  } catch (error) {
    console.error('Error fetching ESG reports:', error);
    res.status(500).json({ message: 'Failed to fetch ESG reports' });
  }
};

// Download ESG report
exports.downloadESGReport = async (req, res) => {
  try {
    const reportId = req.params.reportId;
    
    // In a real app, generate or fetch the report document
    // For demo, we'll send a mock HTML document
    const mockReport = `
      <html>
        <head>
          <title>ESG Report ${reportId}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            h1 { color: #2c8558; }
          </style>
        </head>
        <body>
          <h1>ESG Report #${reportId}</h1>
          <p>This is a demonstration ESG report for download.</p>
          <p>Date: ${new Date().toLocaleDateString()}</p>
        </body>
      </html>
    `;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report-${reportId}.pdf`);
    res.send(Buffer.from(mockReport));
  } catch (error) {
    console.error('Error downloading ESG report:', error);
    res.status(500).json({ message: 'Failed to download ESG report' });
  }
};

// Print ESG report
exports.printESGReport = async (req, res) => {
  try {
    const reportId = req.params.reportId;
    
    // In a real app, generate or fetch the report document to print
    const mockReport = `
      <html>
        <head>
          <title>ESG Report ${reportId}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            h1 { color: #2c8558; }
          </style>
        </head>
        <body>
          <h1>ESG Report #${reportId}</h1>
          <p>This is a demonstration ESG report for printing.</p>
          <p>Date: ${new Date().toLocaleDateString()}</p>
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 1000);
            };
          </script>
        </body>
      </html>
    `;
    
    res.setHeader('Content-Type', 'text/html');
    res.send(mockReport);
  } catch (error) {
    console.error('Error printing ESG report:', error);
    res.status(500).json({ message: 'Failed to print ESG report' });
  }
};

// Get impact leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const leaderboard = [
      {
        rank: 1,
        name: 'Main Campus',
        points: 1800,
        recycled: 650,
        trend: 'up'
      },
      {
        rank: 2,
        name: 'North Branch',
        points: 1200,
        recycled: 350,
        trend: 'up'
      },
      {
        rank: 3,
        name: 'South Branch',
        points: 500,
        recycled: 250,
        trend: 'down'
      },
      {
        rank: 4,
        name: 'East Wing',
        points: 350,
        recycled: 120,
        trend: 'up'
      },
      {
        rank: 5,
        name: 'West Wing',
        points: 300,
        recycled: 100,
        trend: 'down'
      }
    ];
    
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ message: 'Failed to fetch leaderboard' });
  }
};

// Get rewards
exports.getRewards = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const rewards = [
      {
        id: '1',
        name: 'Tree Planting Certificate',
        description: 'A certificate showing a tree has been planted in the name of your institution',
        points: 500,
        status: 'available'
      },
      {
        id: '2',
        name: 'Recycling Equipment',
        description: 'Modern recycling bins for your campus',
        points: 1500,
        status: 'available'
      },
      {
        id: '3',
        name: 'Sustainability Workshop',
        description: 'A full-day workshop on sustainability practices conducted at your institution',
        points: 2500,
        status: 'available'
      }
    ];
    
    res.json(rewards);
  } catch (error) {
    console.error('Error fetching rewards:', error);
    res.status(500).json({ message: 'Failed to fetch rewards' });
  }
};

// Redeem a reward
exports.redeemReward = async (req, res) => {
  try {
    const rewardId = req.params.rewardId;
    
    // In a real app, update database to mark reward as redeemed
    // and deduct points from institution
    
    res.json({ 
      success: true, 
      message: 'Reward redeemed successfully',
      rewardId
    });
  } catch (error) {
    console.error('Error redeeming reward:', error);
    res.status(500).json({ message: 'Failed to redeem reward' });
  }
};

// Get environmental causes
exports.getCauses = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const causes = [
      {
        id: '1',
        name: 'Reforestation Initiative',
        description: 'Help plant trees in deforested areas',
        organization: 'Green Earth',
        targetAmount: 5000,
        currentAmount: 3200
      },
      {
        id: '2',
        name: 'Ocean Cleanup',
        description: 'Support efforts to clean plastic waste from oceans',
        organization: 'Clean Waters',
        targetAmount: 7500,
        currentAmount: 4100
      },
      {
        id: '3',
        name: 'Wildlife Conservation',
        description: 'Protect endangered species and their habitats',
        organization: 'Wildlife Fund',
        targetAmount: 6000,
        currentAmount: 2800
      }
    ];
    
    res.json(causes);
  } catch (error) {
    console.error('Error fetching causes:', error);
    res.status(500).json({ message: 'Failed to fetch causes' });
  }
};

// Donate to a cause
exports.donateToCause = async (req, res) => {
  try {
    const causeId = req.params.causeId;
    const { amount } = req.body;
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }
    
    // In a real app, update database to add donation to cause
    // and deduct points from institution
    
    res.json({ 
      success: true, 
      message: 'Donation made successfully',
      causeId,
      amount
    });
  } catch (error) {
    console.error('Error making donation:', error);
    res.status(500).json({ message: 'Failed to make donation' });
  }
};

// Get inventory items
exports.getInventory = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const inventory = [
      {
        id: '1',
        branchId: '1',
        itemName: 'Paper',
        quantity: 500,
        unit: 'kg',
        date: '2023-06-01'
      },
      {
        id: '2',
        branchId: '1',
        itemName: 'Plastic',
        quantity: 350,
        unit: 'kg',
        date: '2023-06-05'
      },
      {
        id: '3',
        branchId: '2',
        itemName: 'E-waste',
        quantity: 200,
        unit: 'kg',
        date: '2023-06-10'
      }
    ];
    
    res.json(inventory);
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ message: 'Failed to fetch inventory' });
  }
};

// Add inventory item
exports.addInventory = async (req, res) => {
  try {
    const { branchId, itemName, quantity, unit } = req.body;
    
    if (!branchId || !itemName || !quantity || !unit) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // In a real app, add item to database
    const newItem = {
      id: Date.now().toString(),
      branchId,
      itemName,
      quantity,
      unit,
      date: new Date().toISOString().split('T')[0]
    };
    
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error adding inventory item:', error);
    res.status(500).json({ message: 'Failed to add inventory item' });
  }
};

// Get schedules
exports.getSchedules = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const schedules = [
      {
        id: '1',
        branchId: '1',
        frequency: 'Weekly',
        nextPickup: '2023-06-25',
        status: 'Scheduled'
      },
      {
        id: '2',
        branchId: '2',
        frequency: 'Bi-weekly',
        nextPickup: '2023-07-05',
        status: 'Scheduled'
      },
      {
        id: '3',
        branchId: '3',
        frequency: 'Monthly',
        nextPickup: '2023-07-15',
        status: 'Pending'
      }
    ];
    
    res.json(schedules);
  } catch (error) {
    console.error('Error fetching schedules:', error);
    res.status(500).json({ message: 'Failed to fetch schedules' });
  }
};

// Add schedule
exports.addSchedule = async (req, res) => {
  try {
    const { branchId, frequency, nextPickup } = req.body;
    
    if (!branchId || !frequency || !nextPickup) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // In a real app, add schedule to database
    const newSchedule = {
      id: Date.now().toString(),
      branchId,
      frequency,
      nextPickup,
      status: 'Scheduled'
    };
    
    res.status(201).json(newSchedule);
  } catch (error) {
    console.error('Error adding schedule:', error);
    res.status(500).json({ message: 'Failed to add schedule' });
  }
};

// Get contacts
exports.getContacts = async (req, res) => {
  try {
    // Mock data for now - replace with actual database queries
    const contacts = [
      {
        id: '1',
        branchId: '1',
        name: 'John Doe',
        role: 'Branch Manager',
        phone: '+92 300 1234567',
        email: 'john.doe@example.com'
      },
      {
        id: '2',
        branchId: '2',
        name: 'Jane Smith',
        role: 'Admin Coordinator',
        phone: '+92 321 2345678',
        email: 'jane.smith@example.com'
      },
      {
        id: '3',
        branchId: '3',
        name: 'Robert Johnson',
        role: 'Facility Manager',
        phone: '+92 333 3456789',
        email: 'robert.johnson@example.com'
      }
    ];
    
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ message: 'Failed to fetch contacts' });
  }
};

// Add contact
exports.addContact = async (req, res) => {
  try {
    const { branchId, name, role, phone, email } = req.body;
    
    if (!branchId || !name || !role || !phone || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // In a real app, add contact to database
    const newContact = {
      id: Date.now().toString(),
      branchId,
      name,
      role,
      phone,
      email
    };
    
    res.status(201).json(newContact);
  } catch (error) {
    console.error('Error adding contact:', error);
    res.status(500).json({ message: 'Failed to add contact' });
  }
};

// Get branch performance data for leaderboard
exports.getBranchPerformance = async (req, res) => {
  try {
    const timeframe = req.query.timeframe || 'monthly';
    
    // Mock data for now - replace with actual database queries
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