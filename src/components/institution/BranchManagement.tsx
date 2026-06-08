import React, { useState, useEffect } from 'react';
import { 
  Typography, 
  Button, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  TextField, 
  IconButton, 
  Box,
  CircularProgress,
  Alert,
  Snackbar
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon 
} from '@mui/icons-material';
import axios from 'axios';

const BranchManagement: React.FC = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentBranch, setCurrentBranch] = useState({
    name: '',
    location: '',
    totalStudents: 0,
    totalRevenue: 0,
    totalExpenses: 0
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/branches', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBranches(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching branches:', error);
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'Error fetching branches',
        severity: 'error'
      });
    }
  };

  const handleOpenDialog = (branch = null) => {
    if (branch) {
      setCurrentBranch(branch);
      setEditMode(true);
    } else {
      setCurrentBranch({
        name: '',
        location: '',
        totalStudents: 0,
        totalRevenue: 0,
        totalExpenses: 0
      });
      setEditMode(false);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentBranch({
      ...currentBranch,
      [name]: name.includes('total') ? parseFloat(value) || 0 : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      if (editMode) {
        await axios.put(`http://localhost:3000/api/branches/${currentBranch._id}`, currentBranch, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSnackbar({
          open: true,
          message: 'Branch updated successfully',
          severity: 'success'
        });
      } else {
        await axios.post('http://localhost:3000/api/branches', currentBranch, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSnackbar({
          open: true,
          message: 'Branch added successfully',
          severity: 'success'
        });
      }
      
      handleCloseDialog();
      fetchBranches();
    } catch (error) {
      console.error('Error saving branch:', error);
      setSnackbar({
        open: true,
        message: `Error ${editMode ? 'updating' : 'adding'} branch`,
        severity: 'error'
      });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this branch?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:3000/api/branches/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSnackbar({
          open: true,
          message: 'Branch deleted successfully',
          severity: 'success'
        });
        fetchBranches();
      } catch (error) {
        console.error('Error deleting branch:', error);
        setSnackbar({
          open: true,
          message: 'Error deleting branch',
          severity: 'error'
        });
      }
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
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
          Branch Management
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Branch
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Location</TableCell>
              <TableCell align="right">Students</TableCell>
              <TableCell align="right">Revenue</TableCell>
              <TableCell align="right">Expenses</TableCell>
              <TableCell align="right">Profit</TableCell>
              <TableCell align="right">Performance</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {branches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No branches found. Add your first branch!
                </TableCell>
              </TableRow>
            ) : (
              branches.map((branch) => (
                <TableRow key={branch._id}>
                  <TableCell>{branch.name}</TableCell>
                  <TableCell>{branch.location}</TableCell>
                  <TableCell align="right">{branch.totalStudents.toLocaleString()}</TableCell>
                  <TableCell align="right">${branch.totalRevenue.toLocaleString()}</TableCell>
                  <TableCell align="right">${branch.totalExpenses.toLocaleString()}</TableCell>
                  <TableCell align="right">${(branch.totalRevenue - branch.totalExpenses).toLocaleString()}</TableCell>
                  <TableCell align="right">{branch.performanceScore?.toFixed(2) || 'N/A'}</TableCell>
                  <TableCell align="center">
                    <IconButton 
                      color="primary" 
                      onClick={() => handleOpenDialog(branch)}
                      size="small"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton 
                      color="error" 
                      onClick={() => handleDelete(branch._id)}
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>{editMode ? 'Edit Branch' : 'Add New Branch'}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Branch Name"
              type="text"
              fullWidth
              variant="outlined"
              value={currentBranch.name}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="location"
              label="Location"
              type="text"
              fullWidth
              variant="outlined"
              value={currentBranch.location}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="totalStudents"
              label="Total Students"
              type="number"
              fullWidth
              variant="outlined"
              value={currentBranch.totalStudents}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="totalRevenue"
              label="Total Revenue ($)"
              type="number"
              fullWidth
              variant="outlined"
              value={currentBranch.totalRevenue}
              onChange={handleInputChange}
              required
            />
            <TextField
              margin="dense"
              name="totalExpenses"
              label="Total Expenses ($)"
              type="number"
              fullWidth
              variant="outlined"
              value={currentBranch.totalExpenses}
              onChange={handleInputChange}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editMode ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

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

export default BranchManagement; 