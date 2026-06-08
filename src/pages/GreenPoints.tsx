import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

interface LeaderboardUser {
  _id: string;
  name: string;
  greencoins: number;
}

interface User {
  _id: string;
  name: string;
  email: string;
  greencoins: number;
}

export default function GreenPoints() {
  const { user, setUser } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadGreenPointsData();
    loadLeaderboard();
  }, []);

  const loadGreenPointsData = async () => {
    if (!user?._id) return;
    
    try {
      const response = await fetch(`http://localhost:3000/api/greenpoints/${user._id}`);
      if (!response.ok) throw new Error('Failed to load green points data');
      const data = await response.json();
      
      // Update user context with latest data
      setUser({
        ...user,
        greencoins: data.greencoins
      });
    } catch (error) {
      toast.error('Failed to load green points data');
    }
  };

  const loadLeaderboard = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/greenpoints/leaderboard');
      if (!response.ok) throw new Error('Failed to load leaderboard');
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      toast.error('Failed to load leaderboard');
    }
  };

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Green Points Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">Green Points Overview</h2>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-green-800">Your Green Points</h3>
            <p className="text-2xl font-bold text-green-600">{user?.greencoins || 0}</p>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">Green Points Leaderboard</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Green Points
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {leaderboard.map((user, index) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      #{index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.greencoins}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
} 