import React, { useState, useEffect } from 'react';
import { 
  FaChartLine, 
  FaFileAlt, 
  FaTrophy,
  FaDownload,
  FaPrint,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa';
import axios from 'axios';
import Badge from '../ui/badge/Badge';
import Button from '../ui/button/Button';
import { toast } from 'sonner';

interface PointsData {
  total: number;
  history: Array<{
    date: string;
    points: number;
    activity: string;
  }>;
}

interface ESGReport {
  id: string;
  title: string;
  date: string;
  type: string;
  status: string;
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  recycled: number;
  trend: 'up' | 'down';
}

const GreenPoints: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeframe, setTimeframe] = useState('month');
  const [pointsData, setPointsData] = useState<PointsData | null>(null);
  const [esgReports, setEsgReports] = useState<ESGReport[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    fetchData();
  }, [timeframe]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch points data
      const pointsResponse = await axios.get(`http://localhost:3000/api/institution/points?timeframe=${timeframe}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPointsData(pointsResponse.data);
      
      // Fetch ESG reports
      const reportsResponse = await axios.get('http://localhost:3000/api/institution/esg-reports', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEsgReports(reportsResponse.data);
      
      // Fetch leaderboard
      const leaderboardResponse = await axios.get('http://localhost:3000/api/institution/leaderboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaderboard(leaderboardResponse.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data');
      setLoading(false);
      toast.error('Failed to load data');
    }
  };

  const handleTabChange = (index: number) => {
    setActiveTab(index);
  };

  const handleTimeframeChange = (newTimeframe: string) => {
    setTimeframe(newTimeframe);
  };

  const handleDownloadReport = async (reportId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:3000/api/institution/esg-reports/${reportId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${reportId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('Report downloaded successfully');
    } catch (error) {
      console.error('Error downloading report:', error);
      toast.error('Failed to download report');
    }
  };

  const handlePrintReport = async (reportId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:3000/api/institution/esg-reports/${reportId}/print`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(response.data);
        printWindow.document.close();
        printWindow.print();
      }
      
      toast.success('Report printed successfully');
    } catch (error) {
      console.error('Error printing report:', error);
      toast.error('Failed to print report');
    }
  };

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
          Green Points & ESG
        </h1>
        <p className="text-green-100">Track your environmental impact and ESG metrics</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl">
          {error}
        </div>
      )}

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
              Points Statistics
            </button>
            <button
              onClick={() => handleTabChange(1)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 1
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              ESG Reports
            </button>
            <button
              onClick={() => handleTabChange(2)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 2
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Impact Leaderboard
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
              Points Statistics
            </h3>
            <div className="flex space-x-2">
              <Button
                variant={timeframe === 'week' ? 'primary' : 'outline'}
                onClick={() => handleTimeframeChange('week')}
              >
                Week
              </Button>
              <Button
                variant={timeframe === 'month' ? 'primary' : 'outline'}
                onClick={() => handleTimeframeChange('month')}
              >
                Month
              </Button>
              <Button
                variant={timeframe === 'year' ? 'primary' : 'outline'}
                onClick={() => handleTimeframeChange('year')}
              >
                Year
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Total Points
                </h4>
                <div className="flex items-center text-green-600">
                  <FaArrowUp className="mr-1" />
                  <span>12%</span>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-800 dark:text-white/90">
                {pointsData?.total || 0}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Points earned this {timeframe}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 mb-4">
                Points History
              </h4>
              <div className="space-y-4">
                {pointsData?.history?.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {entry.activity}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {entry.date}
                      </p>
                    </div>
                    <Badge color="success">
                      +{entry.points}
                    </Badge>
                  </div>
                )) || (
                  <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">
                    No points history available
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-6">
            ESG Reports
          </h3>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Title
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Date
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Type
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Status
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {Array.isArray(esgReports) && esgReports.length > 0 ? (
                    esgReports.map((report) => (
                      <tr key={report.id}>
                        <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                          {report.title}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {report.date}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {report.type}
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <Badge color="success">
                            {report.status}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadReport(report.id)}
                            >
                              <FaDownload className="mr-1" />
                              Download
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintReport(report.id)}
                            >
                              <FaPrint className="mr-1" />
                              Print
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                        No reports available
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
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-6">
            Impact Leaderboard
          </h3>
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Rank
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Branch
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Points
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Recycled (kg)
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                      Trend
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {Array.isArray(leaderboard) && leaderboard.length > 0 ? (
                    leaderboard.map((entry) => (
                      <tr key={entry.rank}>
                        <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                          #{entry.rank}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-800 dark:text-white/90">
                          {entry.name}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {entry.points}
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 dark:text-gray-400">
                          {entry.recycled}
                        </td>
                        <td className="py-4 px-4 text-sm">
                          {entry.trend === 'up' ? (
                            <div className="flex items-center text-green-600">
                              <FaArrowUp className="mr-1" />
                              <span>Up</span>
                            </div>
                          ) : (
                            <div className="flex items-center text-red-600">
                              <FaArrowDown className="mr-1" />
                              <span>Down</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-4 px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                        No data available
                      </td>
                    </tr>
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

export default GreenPoints; 