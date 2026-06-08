export const institutionSeedData = {
  dashboard: {
    totalBranches: 12,
    totalStudents: 2500,
    performanceScore: 85,
    greenPoints: 12500,
    recentActivity: [
      {
        id: 1,
        date: '2024-03-15',
        branch: 'Main Campus',
        status: 'Completed',
        type: 'Pickup',
        points: 500
      },
      {
        id: 2,
        date: '2024-03-14',
        branch: 'North Campus',
        status: 'Scheduled',
        type: 'Pickup',
        points: 300
      },
      {
        id: 3,
        date: '2024-03-13',
        branch: 'South Campus',
        status: 'Completed',
        type: 'Donation',
        points: 200
      }
    ],
    upcomingPickups: [
      {
        id: 1,
        date: '2024-03-16',
        branch: 'East Campus',
        type: 'Regular',
        status: 'Scheduled'
      },
      {
        id: 2,
        date: '2024-03-17',
        branch: 'West Campus',
        type: 'Bulk',
        status: 'Scheduled'
      }
    ],
    branchPerformance: [
      {
        id: 1,
        name: 'Main Campus',
        totalStudents: 800,
        totalRecycled: 1200,
        performance: 90
      },
      {
        id: 2,
        name: 'North Campus',
        totalStudents: 600,
        totalRecycled: 900,
        performance: 85
      },
      {
        id: 3,
        name: 'South Campus',
        totalStudents: 500,
        totalRecycled: 750,
        performance: 80
      },
      {
        id: 4,
        name: 'East Campus',
        totalStudents: 400,
        totalRecycled: 600,
        performance: 75
      }
    ]
  },
  bulkPickup: {
    branches: [
      {
        id: 1,
        name: 'Main Campus',
        address: '123 University Ave',
        contact: 'John Doe',
        phone: '555-1234'
      },
      {
        id: 2,
        name: 'North Campus',
        address: '456 College St',
        contact: 'Jane Smith',
        phone: '555-5678'
      }
    ],
    inventory: [
      {
        id: 1,
        branch: 'Main Campus',
        type: 'Paper',
        quantity: 500,
        unit: 'kg',
        date: '2024-03-15'
      },
      {
        id: 2,
        branch: 'North Campus',
        type: 'Plastic',
        quantity: 300,
        unit: 'kg',
        date: '2024-03-14'
      }
    ],
    schedules: [
      {
        id: 1,
        branch: 'Main Campus',
        frequency: 'Weekly',
        day: 'Monday',
        time: '10:00 AM'
      },
      {
        id: 2,
        branch: 'North Campus',
        frequency: 'Bi-weekly',
        day: 'Wednesday',
        time: '2:00 PM'
      }
    ],
    contacts: [
      {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        phone: '555-1234',
        role: 'Campus Manager'
      },
      {
        id: 2,
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '555-5678',
        role: 'Sustainability Officer'
      }
    ]
  },
  greenPoints: {
    pointsData: {
      total: 15000,
      available: 12500,
      pending: 2500,
      history: [
        { date: '2024-03-15', points: 500, type: 'Recycling' },
        { date: '2024-03-14', points: 300, type: 'Donation' },
        { date: '2024-03-13', points: 200, type: 'Recycling' }
      ]
    },
    esgReports: [
      {
        id: 1,
        title: 'Q1 2024 Sustainability Report',
        date: '2024-03-01',
        type: 'Quarterly',
        status: 'Completed'
      },
      {
        id: 2,
        title: 'Annual Environmental Impact Report',
        date: '2024-01-15',
        type: 'Annual',
        status: 'Completed'
      }
    ],
    leaderboard: [
      {
        id: 1,
        name: 'Main Campus',
        points: 5000,
        rank: 1,
        change: '+2'
      },
      {
        id: 2,
        name: 'North Campus',
        points: 4500,
        rank: 2,
        change: '-1'
      },
      {
        id: 3,
        name: 'South Campus',
        points: 4000,
        rank: 3,
        change: '+1'
      }
    ]
  },
  rewards: {
    pointsData: {
      total: 15000,
      available: 12500,
      pending: 2500
    },
    rewards: [
      {
        id: 1,
        name: 'Eco-Friendly Office Supplies',
        description: 'Set of sustainable office supplies',
        points: 1000,
        status: 'Available'
      },
      {
        id: 2,
        name: 'Green Certification',
        description: 'Official green campus certification',
        points: 5000,
        status: 'Available'
      }
    ],
    causes: [
      {
        id: 1,
        name: 'Tree Planting Initiative',
        description: 'Support local reforestation efforts',
        organization: 'Green Earth Foundation',
        targetAmount: 10000,
        currentAmount: 7500
      },
      {
        id: 2,
        name: 'Clean Water Project',
        description: 'Provide clean water access to communities',
        organization: 'Water for All',
        targetAmount: 15000,
        currentAmount: 10000
      }
    ]
  }
}; 