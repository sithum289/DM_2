import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, Paper, List, ListItem, ListItemText, ListItemIcon, Chip, Button, Avatar, LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton } from '@mui/material';
import { CalendarToday, Build, Person, PlayArrow, CheckCircle, Assignment, TrendingUp } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { bookingAPI, vehicleAPI, customerAPI } from '../services/api';
import { ServiceBooking, Vehicle, Customer } from '../services/api';

const TechnicianDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes, vehiclesRes, customersRes] = await Promise.all([bookingAPI.getAll(), vehicleAPI.getAll(), customerAPI.getAll()]);
        setBookings(bookingsRes.data);
        setVehicles(vehiclesRes.data);
        setCustomers(customersRes.data);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStatusColor = (status: string) => ({ PENDING: 'warning', CONFIRMED: 'info', IN_PROGRESS: 'info', COMPLETED: 'success', CANCELLED: 'error' }[status] || 'default') as 'warning' | 'info' | 'success' | 'error' | 'default';
  const getCustomerName = (customerId: number) => customers.find(c => c.customerId === customerId)?.fullName || 'Unknown';
  const getVehicleInfo = (vehicleId: number) => {
    const vehicle = vehicles.find(v => v.vehicleId === vehicleId);
    return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})` : bookings.find(b => b.vehicleId === vehicleId)?.vehicleLabel || 'Unknown';
  };

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    await bookingAPI.updateStatus(bookingId, newStatus);
    const response = await bookingAPI.getAll();
    setBookings(response.data);
  };

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  const todayBookings = bookings.filter(booking => booking.scheduledDate && new Date(booking.scheduledDate).toDateString() === new Date().toDateString());
  const pendingBookings = bookings.filter(b => b.status === 'PENDING');
  const inProgressBookings = bookings.filter(b => b.status === 'IN_PROGRESS');
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}><Box><Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>Technician Dashboard</Typography><Typography color="textSecondary">Welcome back, {user?.name}! Here's your schedule for today.</Typography></Box><Avatar sx={{ width: 64, height: 64, bgcolor: 'secondary.main' }}>{user?.name?.charAt(0).toUpperCase()}</Avatar></Box>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><CalendarToday color="warning" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">Today's Jobs</Typography><Typography variant="h4" color="warning.main">{todayBookings.length}</Typography></Box></Box></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><Assignment color="info" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">Pending</Typography><Typography variant="h4" color="info.main">{pendingBookings.length}</Typography></Box></Box></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><PlayArrow color="primary" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">In Progress</Typography><Typography variant="h4" color="primary.main">{inProgressBookings.length}</Typography></Box></Box></CardContent></Card></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><Card><CardContent><Box display="flex" alignItems="center" gap={2}><CheckCircle color="success" sx={{ fontSize: 32 }} /><Box><Typography variant="h6">Completed</Typography><Typography variant="h4" color="success.main">{completedBookings.length}</Typography></Box></Box></CardContent></Card></Grid>
      </Grid>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 8 }}><Paper sx={{ p: 3 }}><Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Today's Schedule</Typography><TableContainer><Table><TableHead><TableRow><TableCell>Time</TableCell><TableCell>Customer</TableCell><TableCell>Vehicle</TableCell><TableCell>Service</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead><TableBody>{todayBookings.length === 0 ? <TableRow><TableCell colSpan={6} align="center"><Typography color="textSecondary">No bookings scheduled for today</Typography></TableCell></TableRow> : todayBookings.map((booking) => <TableRow key={booking.bookingId} hover><TableCell>{booking.scheduledDate ? new Date(booking.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</TableCell><TableCell>{booking.customerName || getCustomerName(booking.customerId)}</TableCell><TableCell>{booking.vehicleLabel || getVehicleInfo(booking.vehicleId)}</TableCell><TableCell>{booking.serviceType}</TableCell><TableCell><Chip label={booking.status} color={getStatusColor(booking.status)} size="small" /></TableCell><TableCell>{booking.status === 'PENDING' && <IconButton color="primary" onClick={() => handleUpdateStatus(booking.bookingId!, 'IN_PROGRESS')} title="Start Work"><PlayArrow /></IconButton>}{booking.status === 'IN_PROGRESS' && <IconButton color="success" onClick={() => handleUpdateStatus(booking.bookingId!, 'COMPLETED')} title="Mark Complete"><CheckCircle /></IconButton>}</TableCell></TableRow>)}</TableBody></Table></TableContainer></Paper></Grid>
        <Grid size={{ xs: 12, md: 4 }}><Paper sx={{ p: 3 }}><Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Quick Actions</Typography><Box display="flex" flexDirection="column" gap={2}><Button variant="contained" startIcon={<Assignment />} fullWidth sx={{ py: 2 }} onClick={() => navigate('/technician/jobs')}>View All Bookings</Button><Button variant="outlined" startIcon={<Build />} fullWidth sx={{ py: 2 }} onClick={() => navigate('/technician/parts')}>Manage Parts</Button><Button variant="outlined" startIcon={<TrendingUp />} fullWidth sx={{ py: 2 }} onClick={() => navigate('/technician/schedule')}>Performance Overview</Button><Button variant="outlined" startIcon={<Person />} fullWidth sx={{ py: 2 }} onClick={() => navigate('/technician/customers')}>Customer List</Button></Box></Paper><Paper sx={{ p: 3, mt: 2 }}><Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>Recent Activity</Typography><List>{completedBookings.slice(0, 3).map((booking) => <ListItem key={booking.bookingId}><ListItemIcon><CheckCircle color="success" /></ListItemIcon><ListItemText primary={`Completed: ${booking.serviceType}`} secondary={`${booking.customerName || getCustomerName(booking.customerId)} - ${booking.vehicleLabel || getVehicleInfo(booking.vehicleId)}`} /></ListItem>)}{completedBookings.length === 0 && <ListItem><ListItemText primary="No recent activity" secondary="Completed jobs will appear here" /></ListItem>}</List></Paper></Grid>
      </Grid>
    </Box>
  );
};

export default TechnicianDashboard;
