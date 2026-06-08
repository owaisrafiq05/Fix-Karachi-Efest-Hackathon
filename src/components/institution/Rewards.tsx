import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Box, 
  Tabs, 
  Tab, 
  Card, 
  CardContent, 
  Grid, 
  Button, 
  TextField, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Chip
} from '@mui/material';
import { 
  Redeem as RedeemIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  LocalOffer as LocalOfferIcon
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'sonner';
import Badge from '../ui/badge/Badge';

interface Reward {
  id: string;
  name: string;
  description: string;
  points: number;
  status: string;
}

interface Cause {
  id: string;
  name: string;
  description: string;
  organization: string;
  targetAmount: number;
  currentAmount: number;
}

interface PointsData {
  total: number;
  available: number;
  pending: number;
}

const Rewards: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pointsData, setPointsData] = useState<PointsData | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [causes, setCauses] = useState<Cause[]>([]);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [selectedCause, setSelectedCause] = useState<Cause | null>(null);
  const [donationAmount, setDonationAmount] = useState('');
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [showDonateDialog, setShowDonateDialog] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Fetch points data
      const pointsResponse = await axios.get('http://localhost:3000/api/institution/points', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPointsData(pointsResponse.data);
      
      // Fetch rewards
      const rewardsResponse = await axios.get('http://localhost:3000/api/institution/rewards', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRewards(rewardsResponse.data);
      
      // Fetch causes
      const causesResponse = await axios.get('http://localhost:3000/api/institution/causes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCauses(causesResponse.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load data');
      setLoading(false);
      toast.error('Failed to load data');
    }
  };

  const handleTabChange = (event: React.SyntheticEvent | null, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleRedeemReward = (reward: Reward) => {
    setSelectedReward(reward);
    setShowRedeemDialog(true);
  };

  const handleDonateToCause = (cause: Cause) => {
    setSelectedCause(cause);
    setShowDonateDialog(true);
  };

  const handleRedeemConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:3000/api/institution/rewards/${selectedReward?.id}/redeem`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowRedeemDialog(false);
      setSelectedReward(null);
      fetchData();
      toast.success('Reward redeemed successfully');
    } catch (error) {
      console.error('Error redeeming reward:', error);
      toast.error('Failed to redeem reward');
    }
  };

  const handleDonateConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:3000/api/institution/causes/${selectedCause?.id}/donate`, {
        amount: parseInt(donationAmount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowDonateDialog(false);
      setSelectedCause(null);
      setDonationAmount('');
      fetchData();
      toast.success('Donation made successfully');
    } catch (error) {
      console.error('Error making donation:', error);
      toast.error('Failed to make donation');
    }
  };

  const handleDonationAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDonationAmount(e.target.value);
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
          Rewards & Causes
        </h1>
        <p className="text-green-100">Redeem your points for rewards or donate to environmental causes</p>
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
              onClick={() => handleTabChange(null, 0)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 0
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Redeem Points
            </button>
            <button
              onClick={() => handleTabChange(null, 1)}
              className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                activeTab === 1
                  ? 'border-green-500 text-green-600 dark:text-green-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              Environmental Causes
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-6">
            Available Rewards
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(rewards) && rewards.length > 0 ? (
              rewards.map((reward) => (
                <div key={reward.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {reward.name}
                    </h4>
                    <Badge color="success">
                      {reward.points} points
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {reward.description}
                  </p>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => handleRedeemReward(reward)}
                  >
                    Redeem
                  </Button>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-sm text-gray-500 dark:text-gray-400 py-4">
                No rewards available
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <h3 className="text-xl font-bold text-gray-800 dark:text-white/90 mb-6">
            Environmental Causes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.isArray(causes) && causes.length > 0 ? (
              causes.map((cause) => (
                <div key={cause.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {cause.name}
                    </h4>
                    <Badge color="success">
                      {cause.organization}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {cause.description}
                  </p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Progress: {cause.currentAmount} / {cause.targetAmount} points
                    </div>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => handleDonateToCause(cause)}
                    >
                      Donate
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-sm text-gray-500 dark:text-gray-400 py-4">
                No causes available
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={showRedeemDialog} onClose={() => setShowRedeemDialog(false)}>
        <DialogTitle>Redeem Reward</DialogTitle>
        <DialogContent>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Are you sure you want to redeem {selectedReward?.name} for {selectedReward?.points} points?
          </p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowRedeemDialog(false)}>Cancel</Button>
          <Button onClick={handleRedeemConfirm} variant="contained" color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={showDonateDialog} onClose={() => setShowDonateDialog(false)}>
        <DialogTitle>Donate to Cause</DialogTitle>
        <DialogContent>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            How many points would you like to donate to {selectedCause?.name}?
          </p>
          <TextField
            type="number"
            value={donationAmount}
            onChange={handleDonationAmountChange}
            label="Points to donate"
            fullWidth
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDonateDialog(false)}>Cancel</Button>
          <Button onClick={handleDonateConfirm} variant="contained" color="primary">
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default Rewards; 