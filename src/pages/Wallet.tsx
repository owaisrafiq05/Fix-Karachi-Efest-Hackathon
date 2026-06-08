import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

interface Redemption {
  amount: number;
  paymentMethod: string;
  accountNumber: string;
  status: string;
  redeemedAt: string;
}

interface LeaderboardUser {
  _id: string;
  name: string;
  greencoins: number;
}

export default function Wallet() {
  const { user } = useAuth();
  const [greencoins, setGreencoins] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
  const [redemptionHistory, setRedemptionHistory] = useState<Redemption[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [redemptionForm, setRedemptionForm] = useState({
    amount: '',
    paymentMethod: '',
    accountNumber: ''
  });

  useEffect(() => {
    if (user?._id) {
      loadWalletData();
      loadLeaderboard();
    }
  }, [user?._id]);

  const loadWalletData = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/wallet/${user?._id}`);
      if (!response.ok) throw new Error('Failed to load wallet data');
      const data = await response.json();
      setGreencoins(data.greencoins || 0);
      setWalletBalance(data.walletBalance || 0);
      setRedemptionHistory(data.redemptionHistory || []);
    } catch (error) {
      toast.error('Failed to load wallet data');
    }
  };

  const loadLeaderboard = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/wallet/leaderboard');
      if (!response.ok) throw new Error('Failed to load leaderboard');
      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      toast.error('Failed to load leaderboard');
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?._id) {
      toast.error('Please login to redeem points');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`http://localhost:3000/api/wallet/${user._id}/redeem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(redemptionForm),
      });

      if (!response.ok) throw new Error('Failed to redeem greencoins');

      await loadWalletData();
      setRedemptionForm({
        amount: '',
        paymentMethod: '',
        accountNumber: ''
      });
      toast.success('Redemption request submitted successfully!');
    } catch (error) {
      toast.error('Failed to redeem greencoins');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Wallet Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">Wallet Overview</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800">Green Points</h3>
              <p className="text-2xl font-bold text-green-600">{greencoins}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800">Wallet Balance</h3>
              <p className="text-2xl font-bold text-blue-600">Rs. {walletBalance}</p>
            </div>
          </div>

          {/* Redemption Form */}
          <form onSubmit={handleRedeem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount to Redeem</label>
              <input
                type="number"
                value={redemptionForm.amount}
                onChange={(e) => setRedemptionForm(prev => ({ ...prev, amount: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
                max={greencoins}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Payment Method</label>
              <select
                value={redemptionForm.paymentMethod}
                onChange={(e) => setRedemptionForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              >
                <option value="">Select payment method</option>
                <option value="easypaisa">EasyPaisa</option>
                <option value="jaazcash">JazzCash</option>
                <option value="sadapay">SadaPay</option>
                <option value="nayapay">NayaPay</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Account Number</label>
              <input
                type="text"
                value={redemptionForm.accountNumber}
                onChange={(e) => setRedemptionForm(prev => ({ ...prev, accountNumber: e.target.value }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !user?._id}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : 'Redeem'}
            </button>
          </form>
        </div>

        {/* Redemption History and Leaderboard */}
        <div className="space-y-6">
          {/* Redemption History */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-6">Redemption History</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Method
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {redemptionHistory.map((redemption, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(redemption.redeemedAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        Rs. {redemption.amount}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {redemption.paymentMethod}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          redemption.status === 'completed' ? 'bg-green-100 text-green-800' :
                          redemption.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {redemption.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold mb-6">Leaderboard</h2>
            <div className="space-y-4">
              {leaderboard.map((user, index) => (
                <div key={user._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-gray-700 mr-4">{index + 1}</span>
                    <span className="text-gray-800">{user.name}</span>
                  </div>
                  <span className="text-green-600 font-bold">{user.greencoins} points</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 