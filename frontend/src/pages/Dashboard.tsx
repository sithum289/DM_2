import React, { useState, useEffect } from 'react';
import { Grid, Card, CardContent, Typography, Box, Paper, LinearProgress } from '@mui/material';
import { People, DirectionsCar, CalendarToday, Build } from '@mui/icons-material';
import { customerAPI, vehicleAPI, bookingAPI, sparePartAPI } from '../services/api';

interface DashboardStats {
  totalCustomers: number;
  totalVehicles: number;
  activeBookings: number;
  totalSpareParts: number;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({ totalCustomers: 0, totalVehicles: 0, activeBookings: 0, totalSpareParts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [customersRes, vehiclesRes, bookingsRes, partsRes] = await Promise.all([
          customerAPI.getAll(),
          vehicleAPI.getAll(),
          bookingAPI.getAll(),
          sparePartAPI.getAll(),
        ]);

        setStats({
          totalCustomers: customersRes.data.length,
          totalVehicles: vehiclesRes.data.length,
          activeBookings: bookingsRes.data.filter(b => ['PENDING', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)).length,
          totalSpareParts: partsRes.data.reduce((sum, part) => sum + part.stockQuantity, 0),
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard: React.FC<{ title: string; value: number; icon: React.ReactNode; color: string }> = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%', background: `linear-gradient(135deg, ${color}22 0%, ${color}44 100%)`, border: `2px solid ${color}` }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="overline">{title}</Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color }}>{value}</Typography>
          </Box>
          <Box sx={{ backgroundColor: `${color}22`, borderRadius: '50%', p: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>Dashboard</Typography>
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard title="Total Customers" value={stats.totalCustomers} icon={<People sx={{ color: '#2196F3', fontSize: 32 }} />} color="#2196F3" /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard title="Total Vehicles" value={stats.totalVehicles} icon={<DirectionsCar sx={{ color: '#4CAF50', fontSize: 32 }} />} color="#4CAF50" /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard title="Active Bookings" value={stats.activeBookings} icon={<CalendarToday sx={{ color: '#FF9800', fontSize: 32 }} />} color="#FF9800" /></Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}><StatCard title="Spare Parts In Stock" value={stats.totalSpareParts} icon={<Build sx={{ color: '#9C27B0', fontSize: 32 }} />} color="#9C27B0" /></Grid>
      </Grid>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 8 }}><Paper sx={{ p: 3, height: 400 }}><Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>Recent Activity</Typography><Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Typography color="textSecondary">Activity chart will be displayed here</Typography></Box></Paper></Grid>
        <Grid size={{ xs: 12, md: 4 }}><Paper sx={{ p: 3, height: 400 }}><Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>Quick Actions</Typography><Box sx={{ mt: 2 }}><Typography color="textSecondary">Quick action buttons will be displayed here</Typography></Box></Paper></Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
