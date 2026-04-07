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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Alert,
  Snackbar,
  Chip,
  Avatar,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  PhotoCamera,
  DirectionsCar,
} from '@mui/icons-material';
import { Vehicle, VehiclePayload, Customer, vehicleAPI, customerAPI } from '../services/api';

const emptyVehicle = (): VehiclePayload => ({
  customerId: 0,
  make: '',
  model: '',
  year: new Date().getFullYear(),
  color: '',
  licensePlate: '',
  vin: '',
  mileage: 0,
});

const Vehicles: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState<VehiclePayload>(emptyVehicle());
  const [searchTerm, setSearchTerm] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

  useEffect(() => {
    fetchVehicles();
    fetchCustomers();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await vehicleAPI.getAll();
      setVehicles(response.data);
    } catch {
      setSnackbar({ open: true, message: 'Error fetching vehicles', severity: 'error' });
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await customerAPI.getAll();
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const handleSubmit = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('vehicle', new Blob([JSON.stringify(formData)], { type: 'application/json' }));
      if (photoFile) {
        formDataToSend.append('photo', photoFile);
      }

      if (editingVehicle?.vehicleId) {
        await vehicleAPI.update(editingVehicle.vehicleId, formDataToSend);
        setSnackbar({ open: true, message: 'Vehicle updated successfully', severity: 'success' });
      } else {
        await vehicleAPI.create(formDataToSend);
        setSnackbar({ open: true, message: 'Vehicle created successfully', severity: 'success' });
      }

      setOpenDialog(false);
      setEditingVehicle(null);
      setFormData(emptyVehicle());
      setPhotoFile(null);
      fetchVehicles();
    } catch {
      setSnackbar({ open: true, message: 'Error saving vehicle', severity: 'error' });
    }
  };

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      customerId: vehicle.customerId || 0,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      color: vehicle.color || '',
      licensePlate: vehicle.licensePlate,
      vin: vehicle.vin || '',
      mileage: vehicle.mileage || 0,
    });
    setOpenDialog(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        await vehicleAPI.delete(id);
        setSnackbar({ open: true, message: 'Vehicle deleted successfully', severity: 'success' });
        fetchVehicles();
      } catch {
        setSnackbar({ open: true, message: 'Error deleting vehicle', severity: 'error' });
      }
    }
  };

  const filteredVehicles = vehicles.filter(vehicle =>
    [vehicle.make, vehicle.model, vehicle.licensePlate, vehicle.customerName || '']
      .some(value => value.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Vehicles
        </Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditingVehicle(null); setFormData(emptyVehicle()); setPhotoFile(null); setOpenDialog(true); }} sx={{ borderRadius: 2 }}>
          Add Vehicle
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} alignItems="center">
          <TextField placeholder="Search vehicles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} sx={{ flexGrow: 1 }} />
          <IconButton color="primary"><Search /></IconButton>
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Photo</TableCell>
              <TableCell>Make & Model</TableCell>
              <TableCell>Year</TableCell>
              <TableCell>License Plate</TableCell>
              <TableCell>VIN</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredVehicles.map((vehicle) => (
              <TableRow key={vehicle.vehicleId} hover>
                <TableCell>
                  <Avatar src={vehicle.photoUrl} sx={{ width: 40, height: 40 }}>
                    <DirectionsCar />
                  </Avatar>
                </TableCell>
                <TableCell>{vehicle.make} {vehicle.model}</TableCell>
                <TableCell>{vehicle.year}</TableCell>
                <TableCell><Chip label={vehicle.licensePlate} variant="outlined" size="small" /></TableCell>
                <TableCell>{vehicle.vin || '-'}</TableCell>
                <TableCell>{vehicle.customerName || 'Unknown'}</TableCell>
                <TableCell>
                  <IconButton onClick={() => handleEdit(vehicle)} color="primary"><Edit /></IconButton>
                  <IconButton onClick={() => handleDelete(vehicle.vehicleId!)} color="error"><Delete /></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Customer</InputLabel>
                <Select value={formData.customerId} label="Customer" onChange={(e) => setFormData({ ...formData, customerId: Number(e.target.value) })}>
                  {customers.map((customer) => (
                    <MenuItem key={customer.customerId} value={customer.customerId}>{customer.fullName}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Make" value={formData.make} onChange={(e) => setFormData({ ...formData, make: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Year" type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Mileage" type="number" value={formData.mileage} onChange={(e) => setFormData({ ...formData, mileage: Number(e.target.value) })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="License Plate" value={formData.licensePlate} onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value })} /></Grid>
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="VIN" value={formData.vin} onChange={(e) => setFormData({ ...formData, vin: e.target.value })} /></Grid>
            <Grid size={{ xs: 12 }}>
              <Button variant="outlined" component="label" startIcon={<PhotoCamera />} sx={{ mt: 1 }}>
                Upload Photo
                <input type="file" hidden accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
              </Button>
              {photoFile && <Chip label={photoFile.name} onDelete={() => setPhotoFile(null)} sx={{ ml: 1 }} />}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">{editingVehicle ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Vehicles;
