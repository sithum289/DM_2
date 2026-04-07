import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, List, ListItem, ListItemIcon, ListItemText, Chip, LinearProgress, Button, Dialog, DialogTitle, DialogContent, DialogActions, Grid, TextField, Alert, Snackbar } from '@mui/material';
import { DirectionsCar, Add } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { Vehicle, VehiclePayload, vehicleAPI } from '../services/api';

const emptyVehicle = (customerId: number): VehiclePayload => ({
  customerId,
  make: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  licensePlate: '',
  vin: '',
  mileage: 0,
});

const CustomerVehiclesPage: React.FC = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<VehiclePayload>(emptyVehicle(user?.customerId || 0));
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  const loadVehicles = async () => {
    if (!user?.customerId) {
      setLoading(false);
      return;
    }
    try {
      const response = await vehicleAPI.getByCustomer(user.customerId);
      setVehicles(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFormData(emptyVehicle(user?.customerId || 0));
    loadVehicles();
  }, [user?.customerId]);

  const handleSubmit = async () => {
    try {
      const data = new FormData();
      data.append('vehicle', new Blob([JSON.stringify(formData)], { type: 'application/json' }));
      await vehicleAPI.create(data);
      setOpenDialog(false);
      setFormData(emptyVehicle(user?.customerId || 0));
      setSnackbar({ open: true, message: 'Vehicle added successfully', severity: 'success' });
      loadVehicles();
    } catch {
      setSnackbar({ open: true, message: 'Failed to add vehicle', severity: 'error' });
    }
  };

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>My Vehicles</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>Add Vehicle</Button>
      </Box>
      <Paper sx={{ p: 3 }}>
        <List>
          {vehicles.length === 0 ? (
            <ListItem><ListItemText primary="No vehicles registered yet" secondary="Add your first vehicle to book a service." /></ListItem>
          ) : vehicles.map((vehicle) => (
            <ListItem key={vehicle.vehicleId} divider>
              <ListItemIcon><DirectionsCar /></ListItemIcon>
              <ListItemText primary={`${vehicle.make} ${vehicle.model}`} secondary={`${vehicle.year} - ${vehicle.licensePlate}`} />
              <Chip label={vehicle.color || 'Active'} size="small" />
            </ListItem>
          ))}
        </List>
      </Paper>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Vehicle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Make" value={formData.make} onChange={(e) => setFormData({ ...formData, make: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth type="number" label="Year" value={formData.year} onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="License Plate" value={formData.licensePlate} onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="VIN" value={formData.vin} onChange={(e) => setFormData({ ...formData, vin: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}><TextField fullWidth type="number" label="Mileage" value={formData.mileage} onChange={(e) => setFormData({ ...formData, mileage: Number(e.target.value) })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpenDialog(false)}>Cancel</Button><Button onClick={handleSubmit} variant="contained">Save Vehicle</Button></DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={5000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default CustomerVehiclesPage;
