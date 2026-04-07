import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, Paper, List, ListItem, ListItemText, ListItemIcon, Chip, Button, Avatar, LinearProgress } from '@mui/material';
import { DirectionsCar, CalendarToday, Build, Person, History, ReportProblem } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { vehicleAPI, bookingAPI } from '../services/api';
import { Vehicle, ServiceBooking } from '../services/api';

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.customerId) {
        setLoading(false);
        return;
      }
      try {
        const [vehiclesRes, bookingsRes] = await Promise.all([
          vehicleAPI.getByCustomer(user.customerId),
          bookingAPI.getByCustomer(user.customerId),
        ]);
        setVehicles(vehiclesRes.data);
        setBookings(bookingsRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const getStatusColor = (status: string) => ({ PENDING: 'warning', CONFIRMED: 'info', IN_PROGRESS: 'info', COMPLETED: 'success', CANCELLED: 'error' }[status] || 'default') as 'warning' | 'info' | 'success' | 'error' | 'default';

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>Welcome back, {user?.name}!</Typography>
          <Typography color="textSecondary">Manage your vehicles, bookings, MongoDB service history, and complaints</Typography>
        </Box>
        <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>{user?.name?.charAt(0).toUpperCase()}</Avatar>
      </Box>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><DirectionsCar color="primary" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">My Vehicles</Typography><Typography variant="h4" color="primary">{vehicles.length}</Typography></Box></Box></CardContent></Card></Grid>
        <Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><CalendarToday color="info" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">Active Bookings</Typography><Typography variant="h4" color="info.main">{bookings.filter(b => ['PENDING', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)).length}</Typography></Box></Box></CardContent></Card></Grid>
        <Grid size={{ xs: 12, md: 4 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><History color="success" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">Completed Services</Typography><Typography variant="h4" color="success.main">{bookings.filter(b => b.status === 'COMPLETED').length}</Typography></Box></Box></CardContent></Card></Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}><Paper sx={{ p: 3 }}><Box display="flex" justifyContent="space-between" alignItems="center" mb={2}><Typography variant="h6" sx={{ fontWeight: 'bold' }}>My Vehicles</Typography><Button variant="outlined" size="small" onClick={() => navigate('/customer/vehicles')}>View Vehicles</Button></Box><List>{vehicles.length === 0 ? <ListItem><ListItemText primary="No vehicles registered" secondary="Add a vehicle so you can create service bookings." /></ListItem> : vehicles.map((vehicle) => <ListItem key={vehicle.vehicleId}><ListItemIcon><DirectionsCar color="action" /></ListItemIcon><ListItemText primary={`${vehicle.make} ${vehicle.model}`} secondary={`${vehicle.year} - ${vehicle.licensePlate}`} /><Chip label="Active" color="success" size="small" /></ListItem>)}</List></Paper></Grid>
        <Grid size={{ xs: 12, md: 6 }}><Paper sx={{ p: 3 }}><Box display="flex" justifyContent="space-between" alignItems="center" mb={2}><Typography variant="h6" sx={{ fontWeight: 'bold' }}>Recent Bookings</Typography><Button variant="outlined" size="small" onClick={() => navigate('/customer/bookings')}>View Bookings</Button></Box><List>{bookings.length === 0 ? <ListItem><ListItemText primary="No service bookings" secondary="Use the bookings page to create your first appointment." /></ListItem> : bookings.slice(0, 5).map((booking) => <ListItem key={booking.bookingId}><ListItemIcon><Build color="action" /></ListItemIcon><ListItemText primary={booking.serviceType} secondary={booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleDateString() : '-'} /><Chip label={booking.status} color={getStatusColor(booking.status)} size="small" /></ListItem>)}</List></Paper></Grid>
      </Grid>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Quick Actions</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><Button variant="contained" fullWidth startIcon={<DirectionsCar />} sx={{ py: 2 }} onClick={() => navigate('/customer/vehicles')}>My Vehicles</Button></Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><Button variant="contained" fullWidth startIcon={<CalendarToday />} sx={{ py: 2 }} onClick={() => navigate('/customer/bookings')}>My Bookings</Button></Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><Button variant="outlined" fullWidth startIcon={<History />} sx={{ py: 2 }} onClick={() => navigate('/customer/history')}>Service History</Button></Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><Button variant="outlined" fullWidth startIcon={<ReportProblem />} sx={{ py: 2 }} onClick={() => navigate('/customer/complaints')}>Complaints</Button></Grid>
        </Grid>
        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}><Button variant="text" fullWidth startIcon={<Person />} sx={{ py: 2 }} onClick={() => navigate('/customer/profile')}>Update Profile</Button></Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default CustomerDashboard;
