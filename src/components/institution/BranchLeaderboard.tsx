import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Box,
  CircularProgress,
  Alert,
  Snackbar,
  Card,
  CardContent,
  Grid,
  Tabs,
  Tab
} from '@mui/material';
import { 
  TrendingUp as TrendingUpIcon,
  EmojiEvents as TrophyIcon
} from '@mui/icons-material';
import axios from 'axios';

const BranchLeaderboard: React.FC = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timeframe, setTimeframe] = useState('monthly');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchBranchPerformance();
  }, [timeframe]);

  const fetchBranchPerformance = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:3000/api/branches/performance?timeframe=${timeframe}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBranches(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching branch performance:', error);
      setError('Failed to load branch performance data');
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'Error fetching branch performance data',
        severity: 'error'
      });
    }
  };

  const handleTimeframeChange = (event, newValue) => {
    setTimeframe(newValue);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getTimeframeLabel = () => {
    switch (timeframe) {
      case 'weekly':
        return 'This Week';
      case 'monthly':
        return 'This Month';
      case 'quarterly':
        return 'This Quarter';
      case 'yearly':
        return 'This Year';
      default:
        return 'This Month';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Branch Performance
        </Typography>
        <Tabs 
          value={timeframe} 
          onChange={handleTimeframeChange}
          aria-label="timeframe tabs"
        >
          <Tab label="Weekly" value="weekly" />
          <Tab label="Monthly" value="monthly" />
          <Tab label="Quarterly" value="quarterly" />
          <Tab label="Yearly" value="yearly" />
        </Tabs>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrophyIcon sx={{ fontSize: 40, color: '#ffd700', mr: 2 }} />
                <Typography variant="h6" component="div">
                  Top Performing Branch
                </Typography>
              </Box>
              {branches.length > 0 ? (
                <>
                  <Typography variant="h4" component="div" sx={{ color: '#ffd700' }}>
                    {branches[0].name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Performance Score: {branches[0].performanceScore.toFixed(2)}
                  </Typography>
                </>
              ) : (
                <Typography variant="body1">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon sx={{ fontSize: 40, color: '#4caf50', mr: 2 }} />
                <Typography variant="h6" component="div">
                  Average Performance
                </Typography>
              </Box>
              {branches.length > 0 ? (
                <>
                  <Typography variant="h4" component="div" sx={{ color: '#4caf50' }}>
                    {(branches.reduce((sum, branch) => sum + branch.performanceScore, 0) / branches.length).toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Across {branches.length} branches
                  </Typography>
                </>
              ) : (
                <Typography variant="body1">No data available</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" component="div">
                  Performance Period
                </Typography>
              </Box>
              <Typography variant="h4" component="div">
                {getTimeframeLabel()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Performance metrics for {getTimeframeLabel().toLowerCase()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        Branch Leaderboard {getTimeframeLabel()}
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Rank</TableCell>
              <TableCell>Branch Name</TableCell>
              <TableCell>Location</TableCell>
              <TableCell align="right">Students</TableCell>
              <TableCell align="right">Revenue</TableCell>
              <TableCell align="right">Expenses</TableCell>
              <TableCell align="right">Profit</TableCell>
              <TableCell align="right">Performance Score</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {branches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No branch performance data available
                </TableCell>
              </TableRow>
            ) : (
              branches.map((branch, index) => (
                <TableRow 
                  key={branch._id}
                  sx={{ 
                    backgroundColor: index === 0 ? 'rgba(255, 215, 0, 0.1)' : 
                                    index === 1 ? 'rgba(192, 192, 192, 0.1)' : 
                                    index === 2 ? 'rgba(205, 127, 50, 0.1)' : 'inherit'
                  }}
                >
                  <TableCell>
                    {index === 0 ? '🥇' : 
                     index === 1 ? '🥈' : 
                     index === 2 ? '🥉' : index + 1}
                  </TableCell>
                  <TableCell>{branch.name}</TableCell>
                  <TableCell>{branch.location}</TableCell>
                  <TableCell align="right">{branch.totalStudents.toLocaleString()}</TableCell>
                  <TableCell align="right">${branch.totalRevenue.toLocaleString()}</TableCell>
                  <TableCell align="right">${branch.totalExpenses.toLocaleString()}</TableCell>
                  <TableCell align="right">${(branch.totalRevenue - branch.totalExpenses).toLocaleString()}</TableCell>
                  <TableCell align="right">{branch.performanceScore.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default BranchLeaderboard; 