import React, { useState, useEffect } from 'react';
import { 
  FaBox, 
  FaUsers, 
  FaChartLine, 
  FaRecycle,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaPlus,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import axios from 'axios';
import Badge from '../../components/ui/badge/Badge';
import Button from '../../components/ui/button/Button';
import { toast } from 'sonner';

interface Pickup {
  id: string;
  branch: string;
  date: string;
  weight: number;
  status: string;
}

interface Branch {
  id: string;
  name: string;
  totalStudents: number;
  totalRecycled: number;
  performance: number;
  points: number;
}

interface DashboardStats {
  totalBranches: number;
  totalStudents: number;
  performanceScore: number;
  greenPoints: number;
  totalRecycled: number;
}

const InstitutionDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [recentPickups, setRecentPickups] = useState<Pickup[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalBranches: 0,
    totalStudents: 0,
    performanceScore: 0,
    greenPoints: 0,
    totalRecycled: 0
  });
  
  // Mock data - replace with actual data from your backend
  const stats = {
    totalBranches: 5,
    totalStudents: 1500,
    performanceScore: 85,
    recentReports: 12,
    totalPickups: 24,
    totalRecycled: 1250,
    greenPoints: 3500
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch branches
      const branchesResponse = await axios.get('http://localhost:3000/api/institution/branches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBranches(branchesResponse.data);
      
      // Fetch recent pickups
      const pickupsResponse = await axios.get('http://localhost:3000/api/institution/pickups/recent', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecentPickups(pickupsResponse.data);
      
      // Fetch dashboard stats
      const statsResponse = await axios.get('http://localhost:3000/api/institution/dashboard/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDashboardStats(statsResponse.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
      setLoading(false);
      toast.error('Failed to load dashboard data');
    }
  };

  const handleTabChange = (index: number) => {
    setActiveTab(index);
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: { 
    title: string; 
    value: number | string; 
    icon: React.ElementType; 
    color: string;
    subtitle?: string;
  }) => (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
      <div className={`flex items-center justify-center w-12 h-12 ${color} rounded-xl`}>
        <Icon className="text-white size-6" />
      </div>

      <div className="flex items-end justify-between mt-5">
        <div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {title}
          </span>
          <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
            {value}
          </h4>
        </div>
        {subtitle && (
          <Badge color="success">
            <FaArrowUp />
            {subtitle}
          </Badge>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 bg-gradient-to-r from-green-600 to-green-800 rounded-2xl p-6 text-white">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Business Dashboard
        </h1>
        <p className="text-green-100">Manage your institution's operations and track performance</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-6 mb-6">
        <StatCard
          title="Total Branches"
          value={dashboardStats.totalBranches}
          icon={FaBox}
          color="bg-blue-600"
          subtitle="Active locations"
        />
        <StatCard
          title="Total Students"
          value={dashboardStats.totalStudents}
          icon={FaUsers}
          color="bg-green-600"
          subtitle="Across all branches"
        />
        <StatCard
          title="Green Points"
          value={dashboardStats.greenPoints}
          icon={FaChartLine}
          color="bg-yellow-600"
          subtitle="Available for redemption"
        />
        <StatCard
          title="Total Recycled"
          value={`${dashboardStats.totalRecycled} kg`}
          icon={FaRecycle}
          color="bg-red-600"
          subtitle="This month"
        />
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex -mb-px">
            <button
              onClick={() => handleTabChange(0)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 0
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => handleTabChange(1)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 1
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Recent Pickups
            </button>
            <button
              onClick={() => handleTabChange(2)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 2
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Branch Performance
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
              Recent Activity
            </h3>
            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Date
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Activity
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Branch
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    <tr>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        Today
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                        New pickup scheduled
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        Main Campus
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        Yesterday
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                        Recycling completed
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        North Branch
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        2 days ago
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                        New branch added
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                        South Branch
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
              Upcoming Pickups
            </h3>
            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Date
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Branch
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {Array.isArray(recentPickups) && recentPickups.length > 0 ? (
                      recentPickups.map((pickup) => (
                        <tr key={pickup.id}>
                          <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                            {pickup.date}
                          </td>
                          <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                            {pickup.branch}
                          </td>
                          <td className="py-4 px-4 text-sm">
                            <Badge color="success">
                              {pickup.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                          No upcoming pickups
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
            Recent Pickups
          </h3>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Date
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Branch
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Weight
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {Array.isArray(recentPickups) && recentPickups.length > 0 ? (
                    recentPickups.map((pickup) => (
                      <tr key={pickup.id}>
                        <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                          {pickup.branch}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {pickup.date}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {pickup.weight} kg
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <Badge color="success">
                            {pickup.status}
                          </Badge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                        No recent pickups available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 2 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-4">
            Branch Performance
          </h3>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Branch
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Students
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Recycled (kg)
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Points
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Performance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {branches.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                        No branches found
                      </td>
                    </tr>
                  ) : (
                    branches.map((branch, index) => (
                      <tr key={index}>
                        <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                          {branch.name}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {branch.totalStudents}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {branch.totalRecycled}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {branch.points}
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <Badge color="success">
                            {branch.performance}%
                          </Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionDashboard; 