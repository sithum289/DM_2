import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Avatar,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Person,
  Edit,
  Delete,
  Refresh,
} from '@mui/icons-material';
import { authService } from '../services/authService';
import { User } from '../types/auth';

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const customers = await authService.getAllCustomers();
      const allUsers: User[] = [
        {
          id: 1,
          email: 'admin@vehicleservice.com',
          name: 'System Administrator',
          role: 'ADMIN',
          phone: '123-456-7890',
          address: 'Admin Office'
        },
        {
          id: 2,
          email: 'tech@vehicleservice.com',
          name: 'John Technician',
          role: 'TECHNICIAN',
          phone: '123-456-7891',
          address: 'Technician Office'
        },
        ...customers
      ];
      setUsers(allUsers);
    } catch (error) {
      setSnackbar({ open: true, message: 'Error fetching users', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'error';
      case 'TECHNICIAN':
        return 'warning';
      case 'CUSTOMER':
        return 'primary';
      default:
        return 'default';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return '👑';
      case 'TECHNICIAN':
        return '🔧';
      case 'CUSTOMER':
        return '👤';
      default:
        return '❓';
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (userId <= 2) {
      setSnackbar({ open: true, message: 'Cannot delete default admin/technician accounts', severity: 'error' });
      return;
    }

    if (window.confirm('Are you sure you want to delete this user?')) {
      // In a real app, this would call the API
      setSnackbar({ open: true, message: 'User deleted successfully', severity: 'success' });
      fetchUsers();
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchUsers();
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <Alert severity="info">Loading users...</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          User Management
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<Refresh />}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Person />}
          >
            Add User
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          System Users Overview
        </Typography>
        <Box display="flex" gap={3} flexWrap="wrap">
          <Chip
            label={`Admin: ${users.filter(u => u.role === 'ADMIN').length}`}
            color="error"
            icon={<span>👑</span>}
          />
          <Chip
            label={`Technicians: ${users.filter(u => u.role === 'TECHNICIAN').length}`}
            color="warning"
            icon={<span>🔧</span>}
          />
          <Chip
            label={`Customers: ${users.filter(u => u.role === 'CUSTOMER').length}`}
            color="primary"
            icon={<span>👤</span>}
          />
          <Chip
            label={`Total: ${users.length}`}
            color="default"
            icon={<span>📊</span>}
          />
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {getRoleIcon(user.role)}
                    </Avatar>
                    <Box>
                      <Typography fontWeight="bold">{user.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        ID: {user.id}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip
                    label={user.role}
                    color={getRoleColor(user.role)}
                    size="small"
                    icon={<span>{getRoleIcon(user.role)}</span>}
                  />
                </TableCell>
                <TableCell>{user.phone || '-'}</TableCell>
                <TableCell>{user.address || '-'}</TableCell>
                <TableCell>
                  <IconButton color="primary" title="Edit User">
                    <Edit />
                  </IconButton>
                  <IconButton
                    color="error"
                    title="Delete User"
                    onClick={() => handleDeleteUser(user.id)}
                    disabled={user.id <= 2}
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserManagement;
